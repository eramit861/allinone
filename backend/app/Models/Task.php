<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    protected $fillable = [
        'service_id',
        'name',
        'slug',
        'unit',
        'min_minutes',
        'max_minutes',
        'typical_minutes',
        'staff_required',
        'skill',
        'frequency',
        'is_addon',
        'is_active',
        'material_cost_paise',
        'materials_optional',
        'approval_status',
        'approved_at',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'min_minutes' => 'float',
            'max_minutes' => 'float',
            'typical_minutes' => 'float',
            'is_addon' => 'boolean',
            'is_active' => 'boolean',
            'materials_optional' => 'boolean',
            'approved_at' => 'datetime',
        ];
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function isApproved(): bool
    {
        return $this->approval_status === 'approved';
    }
}
