<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\CustomerAccessService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class CustomerAuthController extends Controller
{
    public function register(Request $request, CustomerAccessService $access): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'mobile' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'password' => ['required', 'string', 'min:8'],
            'consent' => ['accepted'],
        ]);

        $existing = User::query()->where('email', $data['email'])->orWhere('mobile', $data['mobile'])->first();

        if ($existing && ! $existing->isCustomer()) {
            throw ValidationException::withMessages([
                'email' => 'This email or mobile belongs to an office account.',
            ]);
        }

        if ($existing?->email_verified_at && $existing->password_set_at) {
            throw ValidationException::withMessages([
                'email' => 'An account already exists for this email. Please log in.',
            ]);
        }

        $user = $existing ?? $access->customerFor($data['name'], $data['email'], $data['mobile']);
        $user->forceFill([
            'name' => $data['name'],
            'mobile' => $data['mobile'],
            'password' => $data['password'],
            'password_set_at' => now(),
        ])->save();

        $access->sendAccountVerification($user);

        return response()->json([
            'ok' => true,
            'message' => 'Check your email to verify this account.',
        ], 201);
    }

    public function login(Request $request, AuditLogger $audit): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', $credentials['email'])->first();

        if (! $user || ! $user->is_active || ! $user->isCustomer() || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The email or password is incorrect.'],
            ]);
        }

        if (! $user->email_verified_at) {
            throw ValidationException::withMessages([
                'email' => ['Please verify your email before logging in.'],
            ]);
        }

        $token = $user->createToken('customer-portal')->plainTextToken;
        $audit->record($request, 'auth.customer_login', $user);

        return response()->json([
            'token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function verifyLead(Request $request, Lead $lead, CustomerAccessService $access): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
        ]);

        $user = $access->verifyLead($lead, $data['token']);

        return response()->json([
            'ok' => true,
            'needs_password' => ! $user->password_set_at,
            'message' => 'Your email is verified.',
        ]);
    }

    public function resendLead(Lead $lead, CustomerAccessService $access): JsonResponse
    {
        if ($lead->verified_at) {
            return response()->json(['ok' => true, 'message' => 'This request is already verified.']);
        }

        $access->sendLeadVerification($lead);

        return response()->json(['ok' => true, 'message' => 'A new verification email has been sent.']);
    }

    public function verifyAccount(Request $request, CustomerAccessService $access): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
        ]);

        $access->verifyAccount($data['email'], $data['token']);

        return response()->json([
            'ok' => true,
            'needs_password' => false,
            'message' => 'Your email is verified.',
        ]);
    }

    public function forgotPassword(Request $request, CustomerAccessService $access): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = User::query()
            ->where('email', $data['email'])
            ->where('role', User::ROLE_CUSTOMER)
            ->first();

        if ($user) {
            $access->sendPasswordSetup($user, 'reset_password');
        }

        return response()->json([
            'ok' => true,
            'message' => 'If that email has a customer account, a reset link has been sent.',
        ]);
    }

    public function setPassword(Request $request, CustomerAccessService $access): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = $access->setPassword($data['email'], $data['token'], $data['password']);
        $token = $user->createToken('customer-portal')->plainTextToken;

        return response()->json([
            'ok' => true,
            'token' => $token,
            'user' => $this->userPayload($user),
            'message' => 'Password saved.',
        ]);
    }

    public function leads(Request $request): JsonResponse
    {
        $leads = Lead::query()
            ->where('user_id', $request->user()->id)
            ->with(['service:id,name,slug', 'estimate', 'society:id,name,sector_or_area'])
            ->latest()
            ->get()
            ->map(fn (Lead $lead) => $this->leadPayload($lead));

        return response()->json(['leads' => $leads]);
    }

    public function lead(Request $request, Lead $lead): JsonResponse
    {
        abort_unless($lead->user_id === $request->user()->id, 404);
        $lead->load(['service:id,name,slug', 'estimate', 'society:id,name,sector_or_area']);

        return response()->json(['lead' => $this->leadPayload($lead, true)]);
    }

    /**
     * @return array<string, mixed>
     */
    private function leadPayload(Lead $lead, bool $detailed = false): array
    {
        $estimate = $lead->estimate;
        $payload = [
            'id' => $lead->id,
            'status' => $lead->status,
            'service' => $lead->service,
            'area' => $lead->area,
            'address_kind' => $lead->address_kind,
            'society' => $lead->society,
            'tower' => $lead->tower,
            'flat_number' => $lead->flat_number,
            'floor' => $lead->floor,
            'unlisted_sector' => $lead->unlisted_sector,
            'verified_at' => $lead->verified_at,
            'created_at' => $lead->created_at,
            'estimate' => $estimate ? [
                'prices_visible' => $estimate->prices_visible,
                'minutes_min' => $estimate->minutes_min,
                'minutes_typical' => $estimate->minutes_typical,
                'minutes_max' => $estimate->minutes_max,
                'one_time_min_paise' => $estimate->prices_visible ? $estimate->one_time_min_paise : null,
                'one_time_max_paise' => $estimate->prices_visible ? $estimate->one_time_max_paise : null,
                'monthly_min_paise' => $estimate->prices_visible ? $estimate->monthly_min_paise : null,
                'monthly_max_paise' => $estimate->prices_visible ? $estimate->monthly_max_paise : null,
            ] : null,
        ];

        if ($detailed && $estimate) {
            $payload['estimate']['assumptions'] = $estimate->assumptions;
            $payload['estimate']['lines'] = collect($estimate->lines)->map(function (array $line) use ($estimate) {
                if (! $estimate->prices_visible) {
                    unset($line['price_min_paise'], $line['price_typical_paise'], $line['price_max_paise']);
                }

                return $line;
            })->all();
            $payload['answers'] = $lead->answers;
        }

        return $payload;
    }

    /**
     * @return array{id: int, name: string, email: string, role: string}
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
        ];
    }
}
