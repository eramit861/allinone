<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\CatalogueSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CatalogueAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_catalogue_does_not_include_prices(): void
    {
        $this->seed(CatalogueSeeder::class);

        $response = $this->getJson('/api/v1/catalogue');

        $response->assertOk()
            ->assertJsonMissingPath('categories.0.services.0.tasks')
            ->assertJsonPath('quote_note', 'Request a quote. Public pages do not display rates.');

        $this->assertStringNotContainsString('paise', $response->getContent());
        $this->assertStringNotContainsString('450', $response->getContent());
    }

    public function test_admin_can_view_draft_prices_and_margin(): void
    {
        $this->seed(CatalogueSeeder::class);
        Sanctum::actingAs($this->admin());

        $response = $this->getJson('/api/v1/admin/catalogue');

        $response->assertOk();
        $task = $response->json('categories.0.services.0.tasks.0');
        $this->assertSame('draft', $task['approval_status']);
        $this->assertArrayHasKey('margin_paise', $task['price_with_materials']);
        $this->assertGreaterThan(0, $task['price_with_materials']['total_paise']);
    }

    public function test_supervisor_cannot_edit_catalogue(): void
    {
        Sanctum::actingAs(User::factory()->create([
            'role' => User::ROLE_SUPERVISOR,
            'is_active' => true,
        ]));

        $this->getJson('/api/v1/admin/catalogue')->assertForbidden();
    }

    public function test_admin_can_add_supervisor_and_supervisor_can_add_staff(): void
    {
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/admin/users', [
            'name' => 'Office Supervisor',
            'email' => 'supervisor@example.com',
            'mobile' => '9876543210',
            'role' => 'supervisor',
            'password' => 'password12',
        ])->assertCreated();

        $supervisor = User::query()->where('email', 'supervisor@example.com')->firstOrFail();
        Sanctum::actingAs($supervisor);

        $this->postJson('/api/v1/admin/users', [
            'name' => 'Field Staff',
            'email' => 'staff@example.com',
            'role' => 'staff',
            'password' => 'password12',
        ])->assertCreated();

        $this->postJson('/api/v1/admin/users', [
            'name' => 'Another Supervisor',
            'email' => 'supervisor2@example.com',
            'role' => 'supervisor',
            'password' => 'password12',
        ])->assertForbidden();
    }

    private function admin(): User
    {
        return User::factory()->create([
            'role' => User::ROLE_ADMIN,
            'is_active' => true,
        ]);
    }
}
