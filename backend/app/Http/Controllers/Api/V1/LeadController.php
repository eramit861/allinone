<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Estimate;
use App\Models\Lead;
use App\Models\LeadPhoto;
use App\Models\Questionnaire;
use App\Models\Service;
use App\Models\User;
use App\Services\CustomerAccessService;
use App\Services\EstimateBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LeadController extends Controller
{
    public function store(Request $request, EstimateBuilder $builder, CustomerAccessService $access): JsonResponse
    {
        if (filled($request->input('company'))) {
            return response()->json(['ok' => true]);
        }

        if (is_string($request->input('answers'))) {
            $decoded = json_decode($request->input('answers'), true);
            $request->merge(['answers' => is_array($decoded) ? $decoded : []]);
        }

        $data = $request->validate([
            'service' => ['required', 'string'],
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'mobile' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'area' => ['required', 'in:Chandigarh,Mohali,Panchkula'],
            'consent' => ['accepted'],
            'answers' => ['required', 'array'],
            'photos' => ['nullable', 'array', 'max:6'],
            'photos.*' => ['file', 'image', 'max:5120'],
        ]);

        $existingMobile = User::query()->where('mobile', $data['mobile'])->first();
        if ($existingMobile && strcasecmp((string) $existingMobile->email, $data['email']) !== 0) {
            throw ValidationException::withMessages([
                'mobile' => 'This mobile number is already used by another account. Please log in, or use a different number.',
            ]);
        }

        $service = Service::query()
            ->where('slug', $data['service'])
            ->where('is_active', true)
            ->firstOrFail();

        $questionnaire = Questionnaire::query()
            ->where('service_id', $service->id)
            ->where('is_active', true)
            ->orderByDesc('version')
            ->with('questions')
            ->firstOrFail();

        $answers = $data['answers'];
        $answers['area'] = $data['area'];
        $this->assertRequiredAnswers($questionnaire, $answers);

        $built = $builder->build($service, $answers);

        $lead = DB::transaction(function () use ($data, $service, $questionnaire, $answers, $built, $request) {
            $lead = Lead::query()->create([
                'service_id' => $service->id,
                'questionnaire_id' => $questionnaire->id,
                'status' => 'new',
                'name' => $data['name'],
                'email' => $data['email'],
                'mobile' => $data['mobile'],
                'area' => $data['area'],
                'consent' => true,
                'answers' => $answers,
            ]);

            Estimate::query()->create([
                'lead_id' => $lead->id,
                'service_id' => $service->id,
                ...$built['_store'],
            ]);

            foreach ($request->file('photos', []) as $photo) {
                $path = $photo->store('lead-photos');
                LeadPhoto::query()->create([
                    'lead_id' => $lead->id,
                    'path' => $path,
                    'original_name' => $photo->getClientOriginalName(),
                ]);
            }

            return $lead;
        });

        $access->sendLeadVerification($lead);

        $public = $built;
        unset($public['_store']);

        return response()->json([
            'ok' => true,
            'lead_id' => $lead->id,
            'verification_required' => true,
            'estimate' => $public,
        ], 201);
    }

    private function assertRequiredAnswers(Questionnaire $questionnaire, array $answers): void
    {
        $errors = [];

        foreach ($questionnaire->questions as $question) {
            if (! $question->is_required || $question->type === 'photos') {
                continue;
            }

            if (! $this->isVisible($question->show_if, $answers)) {
                continue;
            }

            $value = $answers[$question->key] ?? null;
            $empty = $value === null || $value === '' || $value === [];

            if ($empty) {
                $errors['answers.'.$question->key] = $question->label.' is required.';
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }

    /**
     * @param  array<string, mixed>|null  $showIf
     * @param  array<string, mixed>  $answers
     */
    private function isVisible(?array $showIf, array $answers): bool
    {
        if (! $showIf) {
            return true;
        }

        $current = $answers[$showIf['key']] ?? null;

        if (isset($showIf['equals'])) {
            return (string) $current === (string) $showIf['equals'];
        }

        if (isset($showIf['contains'])) {
            $list = is_array($current) ? $current : [];

            return in_array($showIf['contains'], $list, true);
        }

        return true;
    }
}
