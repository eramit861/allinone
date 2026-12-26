<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Questionnaire;
use App\Models\Service;
use Illuminate\Http\JsonResponse;

class PublicQuestionnaireController extends Controller
{
    public function show(string $serviceSlug): JsonResponse
    {
        $service = Service::query()
            ->where('slug', $serviceSlug)
            ->where('is_active', true)
            ->firstOrFail();

        $questionnaire = Questionnaire::query()
            ->where('service_id', $service->id)
            ->where('is_active', true)
            ->orderByDesc('version')
            ->with(['questions.options'])
            ->firstOrFail();

        return response()->json([
            'service' => [
                'name' => $service->name,
                'slug' => $service->slug,
            ],
            'questionnaire' => [
                'id' => $questionnaire->id,
                'version' => $questionnaire->version,
                'questions' => $questionnaire->questions->map(fn ($question) => [
                    'key' => $question->key,
                    'label' => $question->label,
                    'type' => $question->type,
                    'step' => $question->step,
                    'step_title' => $question->step_title,
                    'is_required' => $question->is_required,
                    'help_text' => $question->help_text,
                    'show_if' => $question->show_if,
                    'options' => $question->options->map(fn ($option) => [
                        'label' => $option->label,
                        'value' => $option->value,
                    ]),
                ]),
            ],
            'quote_note' => 'Request a quote. Public pages do not display rates.',
        ]);
    }
}
