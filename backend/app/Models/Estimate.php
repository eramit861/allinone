<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Estimate extends Model
{
    protected $fillable = [
        'lead_id',
        'service_id',
        'prices_visible',
        'minutes_min',
        'minutes_typical',
        'minutes_max',
        'one_time_min_paise',
        'one_time_max_paise',
        'monthly_min_paise',
        'monthly_max_paise',
        'assumptions',
        'lines',
    ];

    protected function casts(): array
    {
        return [
            'prices_visible' => 'boolean',
            'assumptions' => 'array',
            'lines' => 'array',
        ];
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
