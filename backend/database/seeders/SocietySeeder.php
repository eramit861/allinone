<?php

namespace Database\Seeders;

use App\Services\SocietyDirectory;
use Illuminate\Database\Seeder;

class SocietySeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('data/tricity_places.csv');
        if (! is_file($path)) {
            return;
        }

        app(SocietyDirectory::class)->importCsv($path);
    }
}
