<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeadPhoto extends Model
{
    protected $fillable = ['lead_id', 'path', 'original_name'];

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
