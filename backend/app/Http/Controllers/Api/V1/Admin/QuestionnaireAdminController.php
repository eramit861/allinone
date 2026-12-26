<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\Questionnaire;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class QuestionnaireAdminController extends Controller
{
    public function index(): JsonResponse
    {
        $questionnaires = Questionnaire::query()
            ->with('service:id,name,slug')
            ->orderBy('id')
            ->get()
            ->map(fn (Questionnaire $questionnaire) => [
                'id' => $questionnaire->id,
                'version' => $questionnaire->version,
                'is_active' => $questionnaire->is_active,
                'service' => $questionnaire->service,
                'question_count' => $questionnaire->questions()->count(),
            ]);

        return response()->json(['questionnaires' => $questionnaires]);
    }

    public function show(Questionnaire $questionnaire): JsonResponse
    {
        $questionnaire->load(['service:id,name,slug', 'questions.options']);

        return response()->json([
            'questionnaire' => [
                'id' => $questionnaire->id,
                'version' => $questionnaire->version,
                'is_active' => $questionnaire->is_active,
                'service' => $questionnaire->service,
                'questions' => $questionnaire->questions->map(fn (Question $question) => $this->questionPayload($question)),
            ],
        ]);
    }

    public function updateQuestion(Request $request, Question $question, AuditLogger $audit): JsonResponse
    {
        $data = $request->validate([
            'label' => ['sometimes', 'string', 'max:180'],
            'help_text' => ['nullable', 'string', 'max:180'],
            'is_required' => ['sometimes', 'boolean'],
            'step' => ['sometimes', 'integer', 'min:1', 'max:12'],
            'step_title' => ['sometimes', 'string', 'max:80'],
            'sort_order' => ['sometimes', 'integer', 'min:1'],
            'type' => ['sometimes', Rule::in(['text', 'number', 'select', 'multiselect', 'date', 'time', 'textarea', 'photos'])],
            'show_if' => ['nullable', 'array'],
            'options' => ['sometimes', 'array'],
            'options.*.label' => ['required_with:options', 'string', 'max:120'],
            'options.*.value' => ['required_with:options', 'string', 'max:80'],
        ]);

        $before = $this->questionPayload($question->load('options'));

        DB::transaction(function () use ($question, $data) {
            $question->fill(collect($data)->except('options')->all())->save();

            if (array_key_exists('options', $data)) {
                $question->options()->delete();
                foreach ($data['options'] as $index => $option) {
                    QuestionOption::query()->create([
                        'question_id' => $question->id,
                        'label' => $option['label'],
                        'value' => $option['value'],
                        'sort_order' => $index + 1,
                    ]);
                }
            }
        });

        $question->refresh()->load('options');
        $audit->record($request, 'question.updated', $question, $before, $this->questionPayload($question));

        return response()->json(['question' => $this->questionPayload($question)]);
    }

    public function storeQuestion(Request $request, Questionnaire $questionnaire, AuditLogger $audit): JsonResponse
    {
        $data = $request->validate([
            'key' => ['required', 'alpha_dash', 'max:60', Rule::unique('questions', 'key')->where('questionnaire_id', $questionnaire->id)],
            'label' => ['required', 'string', 'max:180'],
            'type' => ['required', Rule::in(['text', 'number', 'select', 'multiselect', 'date', 'time', 'textarea', 'photos'])],
            'step' => ['required', 'integer', 'min:1', 'max:12'],
            'step_title' => ['required', 'string', 'max:80'],
            'is_required' => ['boolean'],
            'help_text' => ['nullable', 'string', 'max:180'],
            'show_if' => ['nullable', 'array'],
            'options' => ['nullable', 'array'],
            'options.*.label' => ['required_with:options', 'string', 'max:120'],
            'options.*.value' => ['required_with:options', 'string', 'max:80'],
        ]);

        $question = Question::query()->create([
            'questionnaire_id' => $questionnaire->id,
            'key' => $data['key'],
            'label' => $data['label'],
            'type' => $data['type'],
            'step' => $data['step'],
            'step_title' => $data['step_title'],
            'is_required' => $data['is_required'] ?? true,
            'help_text' => $data['help_text'] ?? null,
            'show_if' => $data['show_if'] ?? null,
            'sort_order' => ($questionnaire->questions()->max('sort_order') ?? 0) + 1,
        ]);

        foreach ($data['options'] ?? [] as $index => $option) {
            QuestionOption::query()->create([
                'question_id' => $question->id,
                'label' => $option['label'],
                'value' => $option['value'],
                'sort_order' => $index + 1,
            ]);
        }

        $audit->record($request, 'question.created', $question, null, $this->questionPayload($question->load('options')));

        return response()->json(['question' => $this->questionPayload($question->load('options'))], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function questionPayload(Question $question): array
    {
        return [
            'id' => $question->id,
            'key' => $question->key,
            'label' => $question->label,
            'type' => $question->type,
            'step' => $question->step,
            'step_title' => $question->step_title,
            'is_required' => $question->is_required,
            'sort_order' => $question->sort_order,
            'help_text' => $question->help_text,
            'show_if' => $question->show_if,
            'options' => $question->options->map(fn ($option) => [
                'id' => $option->id,
                'label' => $option->label,
                'value' => $option->value,
            ]),
        ];
    }
}
