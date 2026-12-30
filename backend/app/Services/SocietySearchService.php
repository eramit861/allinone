<?php

namespace App\Services;

use App\Models\Service;
use App\Models\Society;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

class SocietySearchService
{
    public function search(?string $city, string $query, ?string $serviceSlug = null, int $limit = 20): array
    {
        $city = $city ? trim($city) : null;
        $normalized = Society::normalize($query);
        $cacheKey = $this->cacheKey($city, $normalized, $serviceSlug);

        return Cache::remember($cacheKey, now()->addMinutes(10), function () use ($city, $normalized, $serviceSlug, $limit) {
            $societies = Society::query()
                ->where('active', true)
                ->when($city, fn ($builder) => $builder->where('city', $city))
                ->orderBy('name')
                ->get();

            $serviceId = $serviceSlug
                ? Service::query()->where('slug', $serviceSlug)->value('id')
                : null;

            $servedIds = $serviceId
                ? $societies->isEmpty()
                    ? collect()
                    : Society::query()
                        ->whereIn('id', $societies->pluck('id'))
                        ->whereHas('services', fn ($builder) => $builder->where('services.id', $serviceId)->where('society_services.is_served', true))
                        ->pluck('id')
                : collect();

            $ranked = $normalized === ''
                ? $societies
                : $this->rank($societies, $normalized);

            if (str_starts_with($normalized, 'phase')) {
                $ranked = $this->sortPhaseHits($ranked);
            }

            $ranked = $ranked->take($limit);

            return $ranked->map(fn (Society $society) => $this->payload($society, $servedIds->contains($society->id)))->values()->all();
        });
    }

    public function forgetCache(): void
    {
        Cache::forever($this->versionKey(), ((int) Cache::get($this->versionKey(), 1)) + 1);
    }

    public function findDuplicate(string $city, string $name, ?string $sector): ?Society
    {
        $normalizedName = Society::normalize($name);
        $normalizedSector = Society::normalize($sector);

        return Society::query()
            ->where('city', $city)
            ->get()
            ->first(function (Society $society) use ($normalizedName, $normalizedSector) {
                return Society::normalize($society->name) === $normalizedName
                    && Society::normalize($society->sector_or_area) === $normalizedSector;
            });
    }

    /**
     * @param  Collection<int, Society>  $societies
     * @return Collection<int, Society>
     */
    private function rank(Collection $societies, string $query): Collection
    {
        return $societies
            ->map(function (Society $society) use ($query) {
                $society->search_score = $this->score($society, $query);

                return $society;
            })
            ->filter(fn (Society $society) => $society->search_score > 0)
            ->sortByDesc('search_score')
            ->values();
    }

    private function score(Society $society, string $query): int
    {
        $haystack = $society->search_text ?: Society::buildSearchText($society->name, $society->aliases, $society->sector_or_area);
        $name = Society::normalize($society->name);

        if ($name === $query || $haystack === $query) {
            return 100;
        }

        $sector = Society::normalize($society->sector_or_area);
        if ($sector !== '' && ($sector === $query || $name === 'sector '.$query || $name === 'mdc sector '.$query)) {
            return 95;
        }
        if ($this->startsWithQuery($name, $query) || $this->startsWithQuery($haystack, $query)) {
            return 90;
        }
        if ($this->containsQuery($haystack, $query)) {
            return 80;
        }

        foreach (preg_split('/\s+/', $haystack) ?: [] as $token) {
            if ($token === '') {
                continue;
            }
            if (str_starts_with($token, $query)) {
                return 70;
            }
            if (strlen($query) >= 4 && levenshtein($query, $token) <= 2) {
                return 60;
            }
        }

        if (strlen($query) >= 4 && levenshtein($query, $name) <= 2) {
            return 55;
        }

        similar_text($query, $name, $percent);
        if ($percent >= 72) {
            return 50;
        }

        return 0;
    }

    private function startsWithQuery(string $haystack, string $query): bool
    {
        if (! str_starts_with($haystack, $query)) {
            return false;
        }

        return $this->queryEndsOnBoundary($haystack, $query, strlen($query));
    }

    private function containsQuery(string $haystack, string $query): bool
    {
        $offset = 0;
        while (($position = strpos($haystack, $query, $offset)) !== false) {
            $beforeOk = $position === 0 || $haystack[$position - 1] === ' ';
            if ($beforeOk && $this->queryEndsOnBoundary($haystack, $query, $position + strlen($query))) {
                return true;
            }
            $offset = $position + 1;
        }

        return false;
    }

    private function queryEndsOnBoundary(string $haystack, string $query, int $end): bool
    {
        if (! preg_match('/\d$/', $query)) {
            return true;
        }

        return $end >= strlen($haystack) || $haystack[$end] === ' ';
    }

    /**
     * @param  Collection<int, Society>  $hits
     * @return Collection<int, Society>
     */
    private function sortPhaseHits(Collection $hits): Collection
    {
        return $hits
            ->sort(function (Society $left, Society $right) {
                $leftKey = $this->phaseSortKey($left->name);
                $rightKey = $this->phaseSortKey($right->name);
                if ($leftKey !== null && $rightKey !== null) {
                    return $leftKey <=> $rightKey;
                }
                if ($leftKey !== null) {
                    return -1;
                }
                if ($rightKey !== null) {
                    return 1;
                }

                return ($right->search_score ?? 0) <=> ($left->search_score ?? 0);
            })
            ->values();
    }

    /**
     * @return array{0: int, 1: string, 2: int}|null
     */
    private function phaseSortKey(string $name): ?array
    {
        if (! preg_match('/^phase\s+(\d+)([a-z]*)(\d*)$/i', Society::normalize($name), $matches)) {
            return null;
        }

        return [(int) $matches[1], strtolower($matches[2]), $matches[3] === '' ? 0 : (int) $matches[3]];
    }

    /**
     * @return array<string, mixed>
     */
    public function payload(Society $society, bool $served): array
    {
        return [
            'id' => $society->id,
            'name' => $society->name,
            'sector_or_area' => $society->sector_or_area,
            'city' => $society->city,
            'status' => $society->status,
            'served' => $served,
        ];
    }

    private function cacheKey(?string $city, string $query, ?string $serviceSlug): string
    {
        $version = Cache::get($this->versionKey(), 1);

        return 'societies:'.$version.':'.($city ?: 'all').':'.$query.':'.($serviceSlug ?: 'any');
    }

    private function versionKey(): string
    {
        return 'societies:cache-version';
    }
}
