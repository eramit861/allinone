<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HourlyRate extends Model
{
    protected $fillable = ['key', 'label', 'rate_paise', 'approval_status'];

    public function isApproved(): bool
    {
        return $this->approval_status === 'approved';
    }
}
