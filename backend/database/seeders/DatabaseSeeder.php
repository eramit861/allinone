<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = env('ADMIN_PASSWORD');

        if (! is_string($password) || $password === '') {
            throw new \RuntimeException('Set ADMIN_PASSWORD in .env before seeding the admin user.');
        }

        User::query()->updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'sinduriya.amitk@gmail.com')],
            [
                'name' => env('ADMIN_NAME', 'Sevrion Admin'),
                'password' => $password,
                'role' => User::ROLE_ADMIN,
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        $this->call(CatalogueSeeder::class);
        $this->call(QuestionnaireSeeder::class);
        $this->call(SocietySeeder::class);
    }
}
