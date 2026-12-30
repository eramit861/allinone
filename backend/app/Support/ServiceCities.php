<?php

namespace App\Support;

class ServiceCities
{
    public const ALL = [
        'Chandigarh',
        'Mohali',
        'Kharar',
        'Panchkula',
        'Zirakpur',
    ];

    public static function rule(): string
    {
        return 'in:'.implode(',', self::ALL);
    }

    public static function normalize(?string $city): ?string
    {
        if (! is_string($city) || trim($city) === '') {
            return null;
        }

        foreach (self::ALL as $allowed) {
            if (strcasecmp($allowed, trim($city)) === 0) {
                return $allowed;
            }
        }

        return null;
    }
}
