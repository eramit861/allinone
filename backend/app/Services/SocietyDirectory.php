<?php

namespace App\Services;

use App\Models\Lead;
use App\Models\Service;
use App\Models\Society;
use App\Support\ServiceCities;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SocietyDirectory
{
    public function __construct(private SocietySearchService $search) {}

    /**
     * @param  array<string, mixed>  $input
     * @return array<string, mixed>
     */
    public function resolveLeadAddress(array $input, string $city, string $prefix = ''): array
    {
        $kind = $input[$prefix.'address_kind'] ?? null;
        $societyId = $input[$prefix.'society_id'] ?? null;
        $tower = $this->nullableString($input[$prefix.'tower'] ?? null);
        $flat = $this->nullableString($input[$prefix.'flat_number'] ?? null);
        $floor = $this->nullableString($input[$prefix.'floor'] ?? null);
        $unlistedName = $this->nullableString($input[$prefix.'unlisted_society_name'] ?? null);
        $unlistedSector = $this->nullableString($input[$prefix.'unlisted_sector'] ?? null);

        $resolvedId = null;

        if ($kind === 'society' && $societyId) {
            $society = Society::query()->where('id', $societyId)->where('active', true)->first();
            $resolvedId = $society?->id;
            if (! $society) {
                $kind = $unlistedName ? 'unlisted' : null;
            } elseif (! $unlistedSector) {
                $unlistedSector = $this->nullableString($society->sector_or_area);
            }
        }

        if ($kind === 'unlisted' && $unlistedName) {
            $existing = $this->search->findDuplicate($city, $unlistedName, $unlistedSector);
            if ($existing) {
                $resolvedId = $existing->id;
            } else {
                $created = Society::query()->create([
                    'name' => $unlistedName,
                    'aliases' => [],
                    'sector_or_area' => $unlistedSector,
                    'city' => $city,
                    'source' => 'customer',
                    'verified' => false,
                    'status' => Society::STATUS_PENDING,
                    'active' => true,
                ]);
                $resolvedId = $created->id;
                $this->search->forgetCache();
            }
        }

        if ($kind === 'independent_house') {
            $resolvedId = null;
        }

        return [
            $prefix.'society_id' => $resolvedId,
            $prefix.'address_kind' => $kind,
            $prefix.'tower' => $tower,
            $prefix.'flat_number' => $flat,
            $prefix.'floor' => $floor,
            $prefix.'unlisted_society_name' => $kind === 'unlisted' ? $unlistedName : null,
            $prefix.'unlisted_sector' => $unlistedSector,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function save(array $data, ?Society $society = null): Society
    {
        $city = $data['city'];
        $duplicate = $this->search->findDuplicate($city, $data['name'], $data['sector_or_area'] ?? null);
        if ($duplicate && (! $society || $duplicate->id !== $society->id)) {
            throw ValidationException::withMessages([
                'name' => 'This society is already listed for that city and sector.',
            ]);
        }

        $payload = [
            'name' => $data['name'],
            'aliases' => array_values(array_filter($data['aliases'] ?? [])),
            'sector_or_area' => $data['sector_or_area'] ?? null,
            'city' => $city,
            'pincode' => $data['pincode'] ?? null,
            'latitude' => $data['latitude'] ?? null,
            'longitude' => $data['longitude'] ?? null,
            'source' => $data['source'] ?? ($society?->source ?: 'admin'),
            'verified' => (bool) ($data['verified'] ?? $society?->verified ?? false),
            'status' => $data['status'] ?? ($society?->status ?: Society::STATUS_APPROVED),
            'active' => (bool) ($data['active'] ?? $society?->active ?? true),
        ];

        $society = $society
            ? tap($society)->update($payload)
            : Society::query()->create($payload);

        if (array_key_exists('served_service_ids', $data)) {
            $this->syncServed($society, $data['served_service_ids'] ?? []);
        }

        $this->search->forgetCache();

        return $society->fresh(['services']);
    }

    /**
     * @param  list<int>  $serviceIds
     */
    public function syncServed(Society $society, array $serviceIds): void
    {
        $sync = [];
        foreach (Service::query()->pluck('id') as $serviceId) {
            $sync[$serviceId] = ['is_served' => in_array((int) $serviceId, array_map('intval', $serviceIds), true)];
        }
        $society->services()->sync($sync);
        $this->search->forgetCache();
    }

    public function merge(Society $from, Society $into): Society
    {
        if ($from->id === $into->id) {
            throw ValidationException::withMessages([
                'into_id' => 'Choose a different society to keep.',
            ]);
        }

        DB::transaction(function () use ($from, $into) {
            Lead::query()->where('society_id', $from->id)->update(['society_id' => $into->id]);
            Lead::query()->where('from_society_id', $from->id)->update(['from_society_id' => $into->id]);
            Lead::query()->where('to_society_id', $from->id)->update(['to_society_id' => $into->id]);

            $aliases = collect($into->aliases ?? [])
                ->merge($from->aliases ?? [])
                ->push($from->name)
                ->filter()
                ->unique()
                ->values()
                ->all();

            $into->forceFill(['aliases' => $aliases])->save();
            $from->forceFill(['active' => false, 'status' => Society::STATUS_APPROVED])->save();
        });

        $this->search->forgetCache();

        return $into->fresh(['services']);
    }

    /**
     * @return array{created: int, skipped: int}
     */
    public function importCsv(UploadedFile|string $file): array
    {
        $path = $file instanceof UploadedFile ? $file->getRealPath() : $file;
        $handle = fopen($path, 'r');
        if ($handle === false) {
            throw ValidationException::withMessages(['file' => 'The CSV file could not be read.']);
        }

        $header = fgetcsv($handle) ?: [];
        $header = array_map(fn ($value) => strtolower(trim((string) $value)), $header);
        $created = 0;
        $skipped = 0;
        $seen = [];
        foreach (Society::query()->get(['city', 'name', 'sector_or_area']) as $society) {
            $seen[$society->city.'|'.Society::normalize($society->name).'|'.Society::normalize($society->sector_or_area)] = true;
        }

        while (($row = fgetcsv($handle)) !== false) {
            $record = [];
            foreach ($header as $index => $column) {
                $record[$column] = isset($row[$index]) ? trim((string) $row[$index]) : '';
            }

            $name = $record['name'] ?? '';
            $city = ServiceCities::normalize($record['city'] ?? null);
            if ($name === '' || ! $city) {
                $skipped++;
                continue;
            }

            $sector = ($record['sector_or_area'] ?? '') !== '' ? $record['sector_or_area'] : null;
            $duplicateKey = $city.'|'.Society::normalize($name).'|'.Society::normalize($sector);
            if (isset($seen[$duplicateKey])) {
                $skipped++;
                continue;
            }

            Society::query()->create([
                'name' => $name,
                'aliases' => $this->aliasesFromCsv($record['aliases'] ?? ''),
                'sector_or_area' => $sector,
                'city' => $city,
                'pincode' => ($record['pincode'] ?? '') !== '' ? $record['pincode'] : null,
                'latitude' => ($record['latitude'] ?? '') !== '' ? $record['latitude'] : null,
                'longitude' => ($record['longitude'] ?? '') !== '' ? $record['longitude'] : null,
                'source' => ($record['source'] ?? '') !== '' ? $record['source'] : 'csv',
                'verified' => in_array(strtolower($record['verified'] ?? ''), ['1', 'yes', 'true'], true),
                'status' => Society::STATUS_APPROVED,
                'active' => true,
            ]);
            $seen[$duplicateKey] = true;
            $created++;
        }

        fclose($handle);
        $this->search->forgetCache();

        return ['created' => $created, 'skipped' => $skipped];
    }

    public function exportCsv(): string
    {
        $handle = fopen('php://temp', 'r+');
        fputcsv($handle, ['name', 'aliases', 'sector_or_area', 'city', 'pincode', 'latitude', 'longitude', 'source', 'verified', 'status', 'active']);

        Society::query()->orderBy('city')->orderBy('name')->each(function (Society $society) use ($handle) {
            fputcsv($handle, [
                $society->name,
                implode('|', $society->aliases ?? []),
                $society->sector_or_area,
                $society->city,
                $society->pincode,
                $society->latitude,
                $society->longitude,
                $society->source,
                $society->verified ? 'yes' : 'no',
                $society->status,
                $society->active ? 'yes' : 'no',
            ]);
        });

        rewind($handle);
        $csv = stream_get_contents($handle) ?: '';
        fclose($handle);

        return $csv;
    }

    /**
     * @return list<string>
     */
    private function aliasesFromCsv(string $value): array
    {
        if ($value === '') {
            return [];
        }

        return array_values(array_filter(array_map('trim', preg_split('/[|,]/', $value) ?: [])));
    }

    private function nullableString(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }
        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
