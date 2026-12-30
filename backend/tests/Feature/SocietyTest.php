<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\Service;
use App\Models\Society;
use App\Models\User;
use Database\Seeders\CatalogueSeeder;
use Database\Seeders\QuestionnaireSeeder;
use Database\Seeders\SocietySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SocietyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CatalogueSeeder::class);
        $this->seed(QuestionnaireSeeder::class);
        $this->seed(SocietySeeder::class);
    }

    public function test_seeder_imports_csv_and_skips_duplicates(): void
    {
        $this->assertGreaterThan(1000, Society::query()->count());
        $this->assertSame(0, Society::query()->whereNotNull('pincode')->count());
        $this->assertSame(0, Society::query()->whereNotNull('latitude')->count());
        foreach (['Chandigarh', 'Mohali', 'Kharar', 'Panchkula', 'Zirakpur'] as $city) {
            $this->assertGreaterThan(50, Society::query()->where('city', $city)->count());
        }

        $count = Society::query()->count();
        $this->seed(SocietySeeder::class);

        $this->assertSame($count, Society::query()->count());
        $this->assertDatabaseHas('societies', [
            'name' => 'Homeland Heights',
            'city' => 'Mohali',
            'sector_or_area' => '70',
            'verified' => true,
        ]);
    }

    public function test_search_matches_name_sector_and_spelling(): void
    {
        $this->getJson('/api/v1/societies?city=Mohali&q=Homeland&service=home-cleaning')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Homeland Heights']);

        $this->getJson('/api/v1/societies?city=Mohali&q=70&service=home-cleaning')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Sector 70']);

        $this->getJson('/api/v1/societies?city=Mohali&q=Homland&service=home-cleaning')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Homeland Heights']);

        $this->getJson('/api/v1/societies?city=Mohali&q=Phase%207')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Phase 7'])
            ->assertJsonFragment(['name' => 'Sector 61']);

        $phaseSearch = $this->getJson('/api/v1/societies?city=Mohali&q=phase')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Phase 1'])
            ->assertJsonFragment(['name' => 'Phase 2'])
            ->assertJsonMissing(['name' => 'Phase 1-6']);

        $phaseNames = collect($phaseSearch->json('societies'))->pluck('name')->all();
        $this->assertSame(
            ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 3A1', 'Phase 3A2', 'Phase 3B1', 'Phase 3B2', 'Phase 4'],
            array_slice($phaseNames, 0, 8),
        );

        $this->getJson('/api/v1/societies?city=Chandigarh&q=Sector%2022')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Sector 22']);

        $this->getJson('/api/v1/societies?city=Zirakpur&q=VIP%20Homes')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Vip Homes']);

        $this->getJson('/api/v1/societies?city=Kharar&q=Aman%20City')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Aman City A'])
            ->assertJsonFragment(['name' => 'Aman City B'])
            ->assertJsonMissing(['name' => 'Aman City A & B']);
    }

    public function test_kharar_lead_uses_punjab_gst_and_saves_society(): void
    {
        $society = Society::query()->where('name', 'Sunny Enclave')->firstOrFail();

        $response = $this->postJson('/api/v1/leads', [
            ...$this->leadPayload('Kharar'),
            'address_kind' => 'society',
            'society_id' => $society->id,
            'tower' => 'B',
            'flat_number' => '1204',
            'floor' => '12',
            'unlisted_sector' => '125',
        ]);

        $response->assertCreated();
        $lead = Lead::query()->firstOrFail();
        $this->assertSame($society->id, $lead->society_id);
        $this->assertSame('1204', $lead->flat_number);
        $this->assertSame('12', $lead->floor);
        $this->assertSame('125', $lead->unlisted_sector);
        $this->assertSame('Kharar', $lead->area);
    }

    public function test_unlisted_society_is_saved_as_pending_without_blocking(): void
    {
        $this->postJson('/api/v1/leads', [
            ...$this->leadPayload('Zirakpur'),
            'address_kind' => 'unlisted',
            'unlisted_society_name' => 'New Residency',
            'unlisted_sector' => 'VIP Road',
            'tower' => 'A',
            'flat_number' => '12',
        ])->assertCreated();

        $society = Society::query()->where('name', 'New Residency')->firstOrFail();
        $this->assertSame(Society::STATUS_PENDING, $society->status);
        $this->assertSame('customer', $society->source);
        $this->assertSame($society->id, Lead::query()->value('society_id'));
    }

    public function test_independent_house_and_unserved_society_do_not_block_submit(): void
    {
        $this->postJson('/api/v1/leads', [
            ...$this->leadPayload('Mohali'),
            'address_kind' => 'independent_house',
            'flat_number' => '45',
            'floor' => '1',
            'unlisted_sector' => '70',
        ])->assertCreated();

        $this->assertNull(Lead::query()->value('society_id'));
        $this->assertSame('independent_house', Lead::query()->value('address_kind'));
        $this->assertSame('70', Lead::query()->value('unlisted_sector'));
        $this->assertSame('1', Lead::query()->value('floor'));

        $society = Society::query()->where('name', 'Hero Homes')->firstOrFail();
        $this->postJson('/api/v1/leads', [
            ...$this->leadPayload('Mohali', 'second@example.com', '9876543211'),
            'address_kind' => 'society',
            'society_id' => $society->id,
        ])->assertCreated();

        $this->getJson('/api/v1/societies?city=Mohali&q=Hero&service=home-cleaning')
            ->assertOk()
            ->assertJsonPath('societies.0.served', false);
    }

    public function test_inactive_societies_are_hidden_from_public_search(): void
    {
        Society::query()->where('name', 'Hero Homes')->update(['active' => false]);

        $this->getJson('/api/v1/societies?city=Mohali&q=Hero')
            ->assertOk()
            ->assertJsonMissing(['name' => 'Hero Homes']);
    }

    public function test_admin_can_approve_merge_import_export_and_see_demand(): void
    {
        Sanctum::actingAs($this->admin());

        $pending = Society::query()->create([
            'name' => 'Pending Court',
            'city' => 'Mohali',
            'sector_or_area' => '70',
            'status' => Society::STATUS_PENDING,
            'source' => 'customer',
            'active' => true,
        ]);

        $this->postJson('/api/v1/admin/societies/'.$pending->id.'/approve')
            ->assertOk()
            ->assertJsonPath('society.status', 'approved')
            ->assertJsonPath('society.verified', true);

        $keep = Society::query()->where('name', 'Homeland Heights')->firstOrFail();
        $duplicate = Society::query()->create([
            'name' => 'Homeland Height',
            'city' => 'Mohali',
            'sector_or_area' => '70',
            'status' => Society::STATUS_APPROVED,
            'active' => true,
        ]);

        $service = Service::query()->where('slug', 'home-cleaning')->firstOrFail();
        Lead::query()->create([
            'service_id' => $service->id,
            'questionnaire_id' => $service->questionnaire()->value('id'),
            'status' => 'new',
            'name' => 'Test Guest',
            'email' => 'guest@example.com',
            'mobile' => '9876543210',
            'area' => 'Mohali',
            'society_id' => $duplicate->id,
            'flat_number' => '101',
            'consent' => true,
            'answers' => ['area' => 'Mohali'],
        ]);

        $this->postJson('/api/v1/admin/societies/'.$duplicate->id.'/merge', [
            'into_id' => $keep->id,
        ])->assertOk();

        $this->assertSame($keep->id, Lead::query()->value('society_id'));
        $this->assertFalse($duplicate->fresh()->active);
        $this->assertContains('Homeland Height', $keep->fresh()->aliases);

        $csv = UploadedFile::fake()->createWithContent(
            'societies.csv',
            "name,sector_or_area,city,source,verified\nHomeland Heights,70,Mohali,admin,no\nAdmin Court,70,Mohali,admin,no\n",
        );
        $this->post('/api/v1/admin/societies/import', ['file' => $csv], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('created', 1);

        $this->get('/api/v1/admin/societies/export')->assertOk();
        $this->getJson('/api/v1/admin/societies/demand')
            ->assertOk()
            ->assertJsonFragment(['society' => 'Homeland Heights']);
    }

    public function test_society_search_is_rate_limited(): void
    {
        for ($i = 0; $i < 60; $i++) {
            $this->getJson('/api/v1/societies?city=Mohali&q=Ho')->assertOk();
        }

        $this->getJson('/api/v1/societies?city=Mohali&q=Ho')->assertStatus(429);
    }

    /**
     * @return array<string, mixed>
     */
    private function leadPayload(string $area, string $email = 'guest@example.com', string $mobile = '9876543210'): array
    {
        return [
            'service' => 'home-cleaning',
            'name' => 'Test Guest',
            'email' => $email,
            'mobile' => $mobile,
            'area' => $area,
            'consent' => true,
            'answers' => [
                'area' => $area,
                'bhk' => '2',
                'bathrooms' => 2,
                'balconies' => 1,
                'clean_type' => 'regular',
                'pets' => 'no',
                'frequency_type' => 'one_time',
                'materials_by' => 'sevrion',
                'preferred_date' => '2026-12-28',
            ],
        ];
    }

    private function admin(): User
    {
        return User::factory()->create([
            'role' => User::ROLE_ADMIN,
            'is_active' => true,
        ]);
    }
}
