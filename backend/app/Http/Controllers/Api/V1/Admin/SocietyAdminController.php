<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\Service;
use App\Models\Society;
use App\Services\SocietyDirectory;
use App\Support\ServiceCities;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SocietyAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $societies = Society::query()
            ->withCount('leads')
            ->with('services:id,name,slug')
            ->when($request->string('city')->toString(), fn ($query, $city) => $query->where('city', $city))
            ->when($request->string('status')->toString(), fn ($query, $status) => $query->where('status', $status))
            ->when($request->filled('active'), fn ($query) => $query->where('active', $request->boolean('active')))
            ->when($request->string('q')->toString(), function ($query, $term) {
                $query->where(function ($inner) use ($term) {
                    $inner->where('name', 'like', '%'.$term.'%')
                        ->orWhere('sector_or_area', 'like', '%'.$term.'%')
                        ->orWhere('search_text', 'like', '%'.strtolower($term).'%');
                });
            })
            ->orderBy('city')
            ->orderBy('name')
            ->get()
            ->map(fn (Society $society) => $this->payload($society));

        return response()->json([
            'societies' => $societies,
            'services' => Service::query()->orderBy('name')->get(['id', 'name', 'slug']),
            'cities' => ServiceCities::ALL,
        ]);
    }

    public function store(Request $request, SocietyDirectory $directory): JsonResponse
    {
        $society = $directory->save($this->validated($request));

        return response()->json(['society' => $this->payload($society)], 201);
    }

    public function update(Request $request, Society $society, SocietyDirectory $directory): JsonResponse
    {
        $society = $directory->save($this->validated($request, true), $society);

        return response()->json(['society' => $this->payload($society)]);
    }

    public function approve(Society $society, SocietyDirectory $directory): JsonResponse
    {
        $society = $directory->save([
            'name' => $society->name,
            'aliases' => $society->aliases ?? [],
            'sector_or_area' => $society->sector_or_area,
            'city' => $society->city,
            'pincode' => $society->pincode,
            'latitude' => $society->latitude,
            'longitude' => $society->longitude,
            'source' => $society->source,
            'verified' => true,
            'status' => Society::STATUS_APPROVED,
            'active' => true,
        ], $society);

        return response()->json(['society' => $this->payload($society)]);
    }

    public function deactivate(Society $society, SocietyDirectory $directory): JsonResponse
    {
        $society = $directory->save([
            'name' => $society->name,
            'aliases' => $society->aliases ?? [],
            'sector_or_area' => $society->sector_or_area,
            'city' => $society->city,
            'pincode' => $society->pincode,
            'latitude' => $society->latitude,
            'longitude' => $society->longitude,
            'source' => $society->source,
            'verified' => $society->verified,
            'status' => $society->status,
            'active' => false,
        ], $society);

        return response()->json(['society' => $this->payload($society)]);
    }

    public function merge(Request $request, Society $society, SocietyDirectory $directory): JsonResponse
    {
        $data = $request->validate([
            'into_id' => ['required', 'integer', 'exists:societies,id'],
        ]);

        $into = Society::query()->findOrFail($data['into_id']);
        $kept = $directory->merge($society, $into);

        return response()->json(['society' => $this->payload($kept)]);
    }

    public function import(Request $request, SocietyDirectory $directory): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ]);

        return response()->json($directory->importCsv($request->file('file')));
    }

    public function export(SocietyDirectory $directory): StreamedResponse
    {
        $csv = $directory->exportCsv();

        return response()->streamDownload(function () use ($csv) {
            echo $csv;
        }, 'societies.csv', ['Content-Type' => 'text/csv']);
    }

    public function demand(): JsonResponse
    {
        $groups = Lead::query()
            ->selectRaw('society_id, service_id, count(*) as enquiry_count, max(created_at) as latest_at')
            ->whereNotNull('society_id')
            ->groupBy('society_id', 'service_id')
            ->orderByDesc('enquiry_count')
            ->get();

        $societies = Society::query()->whereIn('id', $groups->pluck('society_id'))->get()->keyBy('id');
        $services = Service::query()->whereIn('id', $groups->pluck('service_id'))->get()->keyBy('id');

        $rows = $groups->map(function ($lead) use ($societies, $services) {
            $society = $societies->get($lead->society_id);
            $flats = Lead::query()
                ->where('society_id', $lead->society_id)
                ->where('service_id', $lead->service_id)
                ->whereNotNull('flat_number')
                ->pluck('flat_number')
                ->unique()
                ->count();

            return [
                'society_id' => $lead->society_id,
                'society' => $society?->name,
                'city' => $society?->city,
                'sector_or_area' => $society?->sector_or_area,
                'service' => $services->get($lead->service_id)?->name,
                'enquiry_count' => (int) $lead->enquiry_count,
                'flat_count' => $flats,
                'latest_at' => $lead->latest_at,
            ];
        });

        return response()->json(['demand' => $rows]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, bool $updating = false): array
    {
        return $request->validate([
            'name' => [$updating ? 'sometimes' : 'required', 'string', 'max:160'],
            'aliases' => ['nullable', 'array'],
            'aliases.*' => ['string', 'max:160'],
            'sector_or_area' => ['nullable', 'string', 'max:120'],
            'city' => [$updating ? 'sometimes' : 'required', 'string', ServiceCities::rule()],
            'pincode' => ['nullable', 'string', 'max:12'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
            'source' => ['nullable', 'string', 'max:160'],
            'verified' => ['nullable', 'boolean'],
            'status' => ['nullable', 'in:approved,pending'],
            'active' => ['nullable', 'boolean'],
            'served_service_ids' => ['nullable', 'array'],
            'served_service_ids.*' => ['integer', 'exists:services,id'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Society $society): array
    {
        $society->loadMissing('services');

        return [
            'id' => $society->id,
            'name' => $society->name,
            'aliases' => $society->aliases ?? [],
            'sector_or_area' => $society->sector_or_area,
            'city' => $society->city,
            'pincode' => $society->pincode,
            'latitude' => $society->latitude,
            'longitude' => $society->longitude,
            'source' => $society->source,
            'verified' => $society->verified,
            'status' => $society->status,
            'active' => $society->active,
            'leads_count' => $society->leads_count ?? $society->leads()->count(),
            'served_service_ids' => $society->services
                ->filter(fn (Service $service) => (bool) $service->pivot?->is_served)
                ->pluck('id')
                ->values(),
        ];
    }
}
