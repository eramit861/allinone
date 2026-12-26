<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\HourlyRate;
use App\Models\PricingSetting;
use App\Models\Task;
use App\Services\AuditLogger;
use App\Services\PricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CatalogueController extends Controller
{
    public function index(PricingService $pricing): JsonResponse
    {
        $settings = PricingSetting::current();
        $rates = HourlyRate::query()->orderBy('label')->get();

        $categories = Category::query()
            ->orderBy('sort_order')
            ->with(['services.tasks.service'])
            ->get()
            ->map(function (Category $category) use ($pricing) {
                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'services' => $category->services->map(function ($service) use ($pricing) {
                        return [
                            'id' => $service->id,
                            'name' => $service->name,
                            'slug' => $service->slug,
                            'hourly_rate_key' => $service->hourly_rate_key,
                            'tasks' => $service->tasks->map(fn (Task $task) => $this->taskPayload($task, $pricing)),
                        ];
                    }),
                ];
            });

        return response()->json([
            'settings' => $settings,
            'hourly_rates' => $rates,
            'categories' => $categories,
        ]);
    }

    public function updateTask(Request $request, Task $task, PricingService $pricing, AuditLogger $audit): JsonResponse
    {
        $data = $this->validatedTask($request);
        $before = $task->only(array_keys($data));
        $task->fill($data);

        if ($task->isDirty()) {
            $task->approval_status = 'draft';
            $task->approved_at = null;
            $task->approved_by = null;
        }

        $task->save();
        $audit->record($request, 'catalogue.task.update', $task, $before, $task->fresh()->toArray());

        return response()->json(['task' => $this->taskPayload($task->fresh(['service']), $pricing)]);
    }

    public function bulkUpdate(Request $request, PricingService $pricing, AuditLogger $audit): JsonResponse
    {
        $payload = $request->validate([
            'tasks' => ['required', 'array', 'min:1'],
            'tasks.*.id' => ['required', 'integer', 'exists:tasks,id'],
            'tasks.*.typical_minutes' => ['sometimes', 'numeric', 'min:0'],
            'tasks.*.min_minutes' => ['sometimes', 'numeric', 'min:0'],
            'tasks.*.max_minutes' => ['sometimes', 'numeric', 'min:0'],
            'tasks.*.staff_required' => ['sometimes', 'integer', 'min:0', 'max:10'],
            'tasks.*.material_cost_paise' => ['sometimes', 'integer', 'min:0'],
            'tasks.*.is_active' => ['sometimes', 'boolean'],
            'tasks.*.is_addon' => ['sometimes', 'boolean'],
        ]);

        $updated = [];

        DB::transaction(function () use ($payload, $request, $audit, $pricing, &$updated) {
            foreach ($payload['tasks'] as $row) {
                $task = Task::query()->with('service')->findOrFail($row['id']);
                $before = $task->toArray();
                unset($row['id']);
                $task->fill($row);
                $task->approval_status = 'draft';
                $task->approved_at = null;
                $task->approved_by = null;
                $task->save();
                $audit->record($request, 'catalogue.task.bulk_update', $task, $before, $task->fresh()->toArray());
                $updated[] = $this->taskPayload($task->fresh(['service']), $pricing);
            }
        });

        return response()->json(['tasks' => $updated]);
    }

    public function approve(Request $request, AuditLogger $audit): JsonResponse
    {
        $payload = $request->validate([
            'task_ids' => ['required', 'array', 'min:1'],
            'task_ids.*' => ['integer', 'exists:tasks,id'],
        ]);

        Task::query()->whereIn('id', $payload['task_ids'])->update([
            'approval_status' => 'approved',
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
        ]);

        HourlyRate::query()->update(['approval_status' => 'approved']);

        $audit->record($request, 'catalogue.tasks.approve', null, null, $payload);

        return response()->json(['ok' => true, 'approved' => count($payload['task_ids'])]);
    }

    public function updateSettings(Request $request, AuditLogger $audit): JsonResponse
    {
        $data = $request->validate([
            'margin_percent' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'gst_percent' => ['sometimes', 'numeric', 'min:0', 'max:40'],
            'cgst_percent' => ['sometimes', 'numeric', 'min:0', 'max:20'],
            'utgst_percent' => ['sometimes', 'numeric', 'min:0', 'max:20'],
            'sgst_percent' => ['sometimes', 'numeric', 'min:0', 'max:20'],
            'default_travel_paise' => ['sometimes', 'integer', 'min:0'],
        ]);

        $settings = PricingSetting::current();
        $before = $settings->toArray();
        $settings->update($data);
        $audit->record($request, 'catalogue.settings.update', $settings, $before, $settings->fresh()->toArray());

        return response()->json(['settings' => $settings->fresh()]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedTask(Request $request): array
    {
        return $request->validate([
            'name' => ['sometimes', 'string', 'max:160'],
            'unit' => ['sometimes', 'in:per visit,room,bathroom,sq ft,utensil load,vehicle,person,plate,hour'],
            'min_minutes' => ['sometimes', 'numeric', 'min:0'],
            'max_minutes' => ['sometimes', 'numeric', 'min:0'],
            'typical_minutes' => ['sometimes', 'numeric', 'min:0'],
            'staff_required' => ['sometimes', 'integer', 'min:0', 'max:10'],
            'skill' => ['sometimes', 'string', 'max:40'],
            'frequency' => ['sometimes', 'string', 'max:30'],
            'is_addon' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'material_cost_paise' => ['sometimes', 'integer', 'min:0'],
            'materials_optional' => ['sometimes', 'boolean'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function taskPayload(Task $task, PricingService $pricing): array
    {
        $withMaterials = $pricing->priceTask($task, 1, true, 0, 'Chandigarh');
        $withoutMaterials = $pricing->priceTask($task, 1, false, 0, 'Chandigarh');

        return [
            'id' => $task->id,
            'name' => $task->name,
            'slug' => $task->slug,
            'unit' => $task->unit,
            'min_minutes' => $task->min_minutes,
            'max_minutes' => $task->max_minutes,
            'typical_minutes' => $task->typical_minutes,
            'staff_required' => $task->staff_required,
            'skill' => $task->skill,
            'frequency' => $task->frequency,
            'is_addon' => $task->is_addon,
            'is_active' => $task->is_active,
            'material_cost_paise' => $task->material_cost_paise,
            'materials_optional' => $task->materials_optional,
            'approval_status' => $task->approval_status,
            'draft' => $task->approval_status !== 'approved',
            'price_with_materials' => $withMaterials,
            'price_without_materials' => $withoutMaterials,
        ];
    }
}
