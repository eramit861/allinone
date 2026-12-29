<?php

namespace App\Services;

use App\Mail\EstimateReadyMail;
use App\Mail\SetPasswordMail;
use App\Mail\VerifyEmailMail;
use App\Models\Estimate;
use App\Models\GuestVerification;
use App\Models\Lead;
use App\Models\PasswordSetupToken;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CustomerAccessService
{
    public function sendLeadVerification(Lead $lead): string
    {
        $token = Str::random(64);

        GuestVerification::query()
            ->where('lead_id', $lead->id)
            ->whereNull('verified_at')
            ->update(['expires_at' => now()]);

        GuestVerification::query()->create([
            'lead_id' => $lead->id,
            'email' => $lead->email,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addDay(),
        ]);

        Mail::to($lead->email)->queue(new VerifyEmailMail(
            $lead->name,
            $this->frontendUrl('/verify?lead='.$lead->id.'&token='.$token),
        ));

        return $token;
    }

    public function sendAccountVerification(User $user): string
    {
        $token = Str::random(64);

        GuestVerification::query()->create([
            'user_id' => $user->id,
            'email' => $user->email,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addDay(),
        ]);

        Mail::to($user->email)->queue(new VerifyEmailMail(
            $user->name,
            $this->frontendUrl('/verify?token='.$token.'&email='.urlencode($user->email)),
        ));

        return $token;
    }

    public function verifyLead(Lead $lead, string $token): User
    {
        $record = GuestVerification::query()
            ->where('lead_id', $lead->id)
            ->where('token_hash', hash('sha256', $token))
            ->latest('id')
            ->first();

        if (! $record || ! $record->isOpen()) {
            throw ValidationException::withMessages([
                'token' => 'This verification link is invalid or has expired.',
            ]);
        }

        return DB::transaction(function () use ($lead, $record) {
            $user = $this->customerFor($lead->name, $lead->email, $lead->mobile);
            $user->forceFill(['email_verified_at' => $user->email_verified_at ?? now()])->save();

            $lead->forceFill([
                'user_id' => $user->id,
                'status' => 'verified',
                'verified_at' => now(),
            ])->save();

            $record->forceFill(['verified_at' => now()])->save();

            $this->sendEstimate($lead->fresh(['service', 'estimate']));

            if (! $user->password_set_at) {
                $this->sendPasswordSetup($user, 'set_password');
            }

            return $user;
        });
    }

    public function verifyAccount(string $email, string $token): User
    {
        $record = GuestVerification::query()
            ->where('email', $email)
            ->whereNull('lead_id')
            ->where('token_hash', hash('sha256', $token))
            ->latest('id')
            ->first();

        if (! $record || ! $record->isOpen() || ! $record->user) {
            throw ValidationException::withMessages([
                'token' => 'This verification link is invalid or has expired.',
            ]);
        }

        $record->forceFill(['verified_at' => now()])->save();
        $record->user->forceFill(['email_verified_at' => now()])->save();

        return $record->user;
    }

    public function sendPasswordSetup(User $user, string $purpose = 'set_password'): string
    {
        $token = Str::random(64);

        PasswordSetupToken::query()
            ->where('user_id', $user->id)
            ->whereNull('used_at')
            ->update(['expires_at' => now()]);

        PasswordSetupToken::query()->create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $token),
            'purpose' => $purpose,
            'expires_at' => now()->addHours(48),
        ]);

        Mail::to($user->email)->queue(new SetPasswordMail(
            $user->name,
            $this->frontendUrl('/set-password?email='.urlencode($user->email).'&token='.$token),
            $purpose,
        ));

        return $token;
    }

    public function setPassword(string $email, string $token, string $password): User
    {
        $user = User::query()->where('email', $email)->where('role', User::ROLE_CUSTOMER)->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => 'This password link is invalid or has expired.',
            ]);
        }

        $record = PasswordSetupToken::query()
            ->where('user_id', $user->id)
            ->where('token_hash', hash('sha256', $token))
            ->latest('id')
            ->first();

        if (! $record || ! $record->isOpen()) {
            throw ValidationException::withMessages([
                'token' => 'This password link is invalid or has expired.',
            ]);
        }

        $user->forceFill([
            'password' => $password,
            'password_set_at' => now(),
            'email_verified_at' => $user->email_verified_at ?? now(),
        ])->save();

        $record->forceFill(['used_at' => now()])->save();

        return $user;
    }

    public function customerFor(string $name, string $email, ?string $mobile = null): User
    {
        $user = User::query()->where('email', $email)->first();

        if ($user && ! $user->isCustomer()) {
            throw ValidationException::withMessages([
                'email' => 'This email belongs to an office account.',
            ]);
        }

        if ($user) {
            if ($mobile && ! $user->mobile) {
                $this->assertMobileAvailable($mobile, $user->id);
                $user->forceFill(['mobile' => $mobile])->save();
            }

            return $user;
        }

        if ($mobile) {
            $this->assertMobileAvailable($mobile);
        }

        return User::query()->create([
            'name' => $name,
            'email' => $email,
            'mobile' => $mobile,
            'role' => User::ROLE_CUSTOMER,
            'is_active' => true,
            'password' => Hash::make(Str::random(32)),
        ]);
    }

    private function assertMobileAvailable(string $mobile, ?int $ignoreUserId = null): void
    {
        $taken = User::query()
            ->where('mobile', $mobile)
            ->when($ignoreUserId, fn ($query) => $query->where('id', '!=', $ignoreUserId))
            ->exists();

        if ($taken) {
            throw ValidationException::withMessages([
                'token' => 'This mobile number is already used by another account. Please log in, or send a new request with a different number.',
            ]);
        }
    }

    private function sendEstimate(Lead $lead): void
    {
        $estimate = $lead->estimate;
        if (! $estimate instanceof Estimate) {
            return;
        }

        $payload = [
            'minutes_min' => $estimate->minutes_min,
            'minutes_max' => $estimate->minutes_max,
            'prices_visible' => $estimate->prices_visible,
            'billing' => $estimate->monthly_min_paise ? 'monthly' : 'one_time',
            'one_time_min_paise' => $estimate->one_time_min_paise,
            'one_time_max_paise' => $estimate->one_time_max_paise,
            'monthly_min_paise' => $estimate->monthly_min_paise,
            'monthly_max_paise' => $estimate->monthly_max_paise,
            'quote_note' => $estimate->prices_visible
                ? 'This range uses the current approved rates. We confirm the final quote before work starts.'
                : 'We will confirm the rupee quote after reviewing your answers.',
        ];

        Mail::to($lead->email)->queue(new EstimateReadyMail(
            $lead->name,
            $lead->service?->name ?? 'service',
            $payload,
            $this->frontendUrl('/account'),
        ));
    }

    private function frontendUrl(string $path): string
    {
        return rtrim((string) env('FRONTEND_URL', 'http://localhost:3000'), '/').$path;
    }
}
