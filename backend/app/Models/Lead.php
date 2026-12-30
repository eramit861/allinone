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
        'society_id',
        'address_kind',
        'tower',
        'flat_number',
        'floor',
        'unlisted_society_name',
        'unlisted_sector',
        'from_society_id',
        'from_address_kind',
        'from_tower',
        'from_flat_number',
        'from_floor',
        'from_unlisted_society_name',
        'from_unlisted_sector',
        'to_society_id',
        'to_address_kind',
        'to_tower',
        'to_flat_number',
        'to_floor',
        'to_unlisted_society_name',
        'to_unlisted_sector',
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

    public function society(): BelongsTo
    {
        return $this->belongsTo(Society::class);
    }

    public function fromSociety(): BelongsTo
    {
        return $this->belongsTo(Society::class, 'from_society_id');
    }

    public function toSociety(): BelongsTo
    {
        return $this->belongsTo(Society::class, 'to_society_id');
    }
}
