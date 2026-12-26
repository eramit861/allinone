<?php

namespace Tests\Feature;

use App\Models\HourlyRate;
use App\Models\Lead;
use App\Models\Task;
use Database\Seeders\CatalogueSeeder;
use Database\Seeders\QuestionnaireSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EstimatePreviewTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CatalogueSeeder::class);
        $this->seed(QuestionnaireSeeder::class);
    }

    public function test_public_questionnaire_does_not_include_prices(): void
    {
        $response = $this->getJson('/api/v1/questionnaires/home-cleaning');

        $response->assertOk()
            ->assertJsonPath('service.slug', 'home-cleaning')
            ->assertJsonMissingPath('questionnaire.questions.0.rate');

        $this->assertStringNotContainsString('paise', $response->getContent());
        $this->assertGreaterThan(8, count($response->json('questionnaire.questions')));
    }

    public function test_draft_estimate_hides_rupees_and_lists_minutes(): void
    {
        $response = $this->postJson('/api/v1/estimates/preview', [
            'service' => 'home-cleaning',
            'answers' => $this->homeAnswers(),
        ]);

        $response->assertOk()
            ->assertJsonPath('estimate.prices_visible', false)
            ->assertJsonMissingPath('estimate.one_time_min_paise')
            ->assertJsonMissingPath('estimate.lines.0.price_typical_paise');

        $this->assertGreaterThan(0, $response->json('estimate.minutes_typical'));
        $this->assertNotEmpty($response->json('estimate.lines'));
        $this->assertStringNotContainsString('paise', $response->getContent());
    }

    public function test_approved_rates_reveal_estimate_range(): void
    {
        Task::query()->update(['approval_status' => 'approved']);
        HourlyRate::query()->update(['approval_status' => 'approved']);

        $response = $this->postJson('/api/v1/estimates/preview', [
            'service' => 'home-cleaning',
            'answers' => $this->homeAnswers(),
        ]);

        $response->assertOk()->assertJsonPath('estimate.prices_visible', true);
        $this->assertGreaterThan(0, $response->json('estimate.one_time_min_paise'));
        $this->assertGreaterThanOrEqual(
            $response->json('estimate.one_time_min_paise'),
            $response->json('estimate.one_time_max_paise'),
        );
    }

    public function test_maid_estimate_is_monthly_and_caps_sunday(): void
    {
        $response = $this->postJson('/api/v1/estimates/preview', [
            'service' => 'maid-service',
            'answers' => [
                'area' => 'Mohali',
                'bhk' => '2',
                'bathrooms' => 2,
                'family_size' => 3,
                'duties' => ['sweep', 'mop', 'utensils', 'dust'],
                'visits_per_day' => '1',
                'days_per_week' => 7,
                'materials_by' => 'customer',
                'preferred_date' => '2026-12-28',
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('estimate.billing', 'monthly')
            ->assertJsonPath('estimate.visits_per_month', 25.98);
    }

    public function test_twenty_four_hour_cover_uses_two_shifts(): void
    {
        $response = $this->postJson('/api/v1/estimates/preview', [
            'service' => 'full-time-maid',
            'answers' => [
                'area' => 'Chandigarh',
                'cover_type' => '24h',
                'shift_count' => '2',
                'cooking' => 'no',
                'child_elder' => 'no',
                'sunday_replacement' => 'no',
                'preferred_date' => '2026-12-28',
            ],
        ]);

        $slugs = collect($response->json('estimate.lines'))->pluck('slug');
        $this->assertTrue($slugs->contains('24-hour-cover-shift-a'));
        $this->assertTrue($slugs->contains('24-hour-cover-shift-b'));
        $this->assertFalse($slugs->contains('24-hour-cover-shift-c-if-used'));
    }

    public function test_guest_can_save_a_lead_with_hidden_draft_prices(): void
    {
        $response = $this->postJson('/api/v1/leads', [
            'service' => 'catering',
            'name' => 'Test Guest',
            'email' => 'guest@example.com',
            'mobile' => '9876543210',
            'area' => 'Chandigarh',
            'consent' => true,
            'answers' => [
                'area' => 'Chandigarh',
                'guests' => 25,
                'preferred_date' => '2026-12-30',
                'cutlery' => 'yes',
                'serving' => 'serving',
                'live_counter' => 'no',
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('estimate.prices_visible', false);

        $this->assertSame(1, Lead::query()->count());
        $this->assertDatabaseHas('estimates', ['lead_id' => $response->json('lead_id')]);
    }

    /**
     * @return array<string, mixed>
     */
    private function homeAnswers(): array
    {
        return [
            'area' => 'Chandigarh',
            'bhk' => '2',
            'bathrooms' => 2,
            'balconies' => 1,
            'clean_type' => 'regular',
            'pets' => 'no',
            'frequency_type' => 'one_time',
            'materials_by' => 'sevrion',
            'preferred_date' => '2026-12-28',
        ];
    }
}
