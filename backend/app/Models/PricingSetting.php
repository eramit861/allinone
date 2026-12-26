<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingSetting extends Model
{
    protected $fillable = [
        'margin_percent',
        'gst_percent',
        'cgst_percent',
        'utgst_percent',
        'sgst_percent',
        'default_travel_paise',
    ];

    protected function casts(): array
    {
        return [
            'margin_percent' => 'float',
            'gst_percent' => 'float',
            'cgst_percent' => 'float',
            'utgst_percent' => 'float',
            'sgst_percent' => 'float',
        ];
    }

    public static function current(): self
    {
        return static::query()->firstOrFail();
    }
}
