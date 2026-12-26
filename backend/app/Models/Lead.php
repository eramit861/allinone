<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Lead extends Model
{
    protected $fillable = [
        'user_id',
        'service_id',
        'questionnaire_id',
        'status',
        'verified_at',
        'name',
        'email',
        'mobile',
        'area',
        'consent',
        'answers',
    ];

    protected function casts(): array
    {
        return [
            'consent' => 'boolean',
            'answers' => 'array',
            'verified_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function estimate(): HasOne
    {
        return $this->hasOne(Estimate::class);
    }

    public function photos(): HasMany
    {
        return $this->hasMany(LeadPhoto::class);
    }
}
