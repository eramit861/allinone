<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Society extends Model
{
    public const STATUS_APPROVED = 'approved';

    public const STATUS_PENDING = 'pending';

    protected $fillable = [
        'name',
        'aliases',
        'sector_or_area',
        'city',
        'pincode',
        'latitude',
        'longitude',
        'source',
        'verified',
        'status',
        'active',
        'search_text',
    ];

    protected function casts(): array
    {
        return [
            'aliases' => 'array',
            'verified' => 'boolean',
            'active' => 'boolean',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (Society $society) {
            $society->search_text = self::buildSearchText(
                $society->name,
                $society->aliases ?? [],
                $society->sector_or_area,
            );
        });
    }

    /**
     * @param  list<string>|null  $aliases
     */
    public static function buildSearchText(?string $name, ?array $aliases, ?string $sector): string
    {
        $parts = array_filter([
            $name,
            $sector,
            ...($aliases ?? []),
        ], fn ($value) => is_string($value) && trim($value) !== '');

        return self::normalize(implode(' ', $parts));
    }

    public static function normalize(?string $value): string
    {
        $value = strtolower(trim((string) $value));
        $value = preg_replace('/[^a-z0-9]+/', ' ', $value) ?? '';

        return trim(preg_replace('/\s+/', ' ', $value) ?? '');
    }

    public function leads(): HasMany
    {
        return $this->hasMany(Lead::class);
    }

    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class, 'society_services')
            ->withPivot('is_served')
            ->withTimestamps();
    }
}
