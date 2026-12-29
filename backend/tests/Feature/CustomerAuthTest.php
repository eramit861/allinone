<?php

namespace Tests\Feature;

use App\Mail\EstimateReadyMail;
use App\Mail\SetPasswordMail;
use App\Mail\VerifyEmailMail;
use App\Models\Lead;
use App\Models\User;
use Database\Seeders\CatalogueSeeder;
use Database\Seeders\QuestionnaireSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CustomerAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CatalogueSeeder::class);
        $this->seed(QuestionnaireSeeder::class);
        Mail::fake();
    }

    public function test_plain_text_links_keep_the_query_ampersand(): void
    {
        $verify = (new VerifyEmailMail('Amit', 'https://sevrionservices.com/verify?lead=1&token=abc'))->render();
        $this->assertStringContainsString('lead=1&token=abc', $verify);
        $this->assertStringNotContainsString('&amp;', $verify);

        $setup = (new SetPasswordMail('Amit', 'https://sevrionservices.com/set-password?email=a%40example.com&token=abc'))->render();
        $this->assertStringContainsString('email=a%40example.com&token=abc', $setup);
        $this->assertStringNotContainsString('&amp;', $setup);
    }

    public function test_guest_lead_sends_verification_and_hides_estimate_email_until_verified(): void
    {
        $leadId = $this->createLead();

        Mail::assertQueued(VerifyEmailMail::class);
        Mail::assertNotQueued(EstimateReadyMail::class);
        $this->assertSame('new', Lead::query()->find($leadId)?->status);
    }

    public function test_valid_token_verifies_lead_creates_customer_and_emails_estimate(): void
    {
        $leadId = $this->createLead();
        $token = $this->tokenFromVerifyMail();

        $this->postJson("/api/v1/leads/{$leadId}/verify", ['token' => $token])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('needs_password', true);

        $lead = Lead::query()->findOrFail($leadId);
        $this->assertSame('verified', $lead->status);
        $this->assertNotNull($lead->user_id);
        $this->assertDatabaseHas('users', [
            'email' => 'guest@example.com',
            'role' => User::ROLE_CUSTOMER,
        ]);

        Mail::assertQueued(EstimateReadyMail::class);
        Mail::assertQueued(SetPasswordMail::class);
    }

    public function test_verify_fails_cleanly_when_mobile_belongs_to_another_account(): void
    {
        $leadId = $this->createLead();
        $token = $this->tokenFromVerifyMail();

        User::query()->create([
            'name' => 'Existing Customer',
            'email' => 'existing@example.com',
            'mobile' => '9876543210',
            'role' => User::ROLE_CUSTOMER,
            'is_active' => true,
            'password' => 'password12',
            'password_set_at' => now(),
            'email_verified_at' => now(),
        ]);

        $this->postJson("/api/v1/leads/{$leadId}/verify", ['token' => $token])
            ->assertStatus(422)
            ->assertJsonPath('errors.token.0', 'This mobile number is already used by another account. Please log in, or send a new request with a different number.');

        $this->assertSame('new', Lead::query()->find($leadId)?->status);

        $this->postJson("/api/v1/leads/{$leadId}/verify", ['token' => $token])
            ->assertStatus(422)
            ->assertJsonPath('errors.token.0', 'This mobile number is already used by another account. Please log in, or send a new request with a different number.');
    }

    public function test_lead_submit_rejects_a_mobile_used_by_another_email(): void
    {
        User::query()->create([
            'name' => 'Existing Customer',
            'email' => 'existing@example.com',
            'mobile' => '9876543210',
            'role' => User::ROLE_CUSTOMER,
            'is_active' => true,
            'password' => 'password12',
        ]);

        $this->postJson('/api/v1/leads', [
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
        ])
            ->assertStatus(422)
            ->assertJsonPath('errors.mobile.0', 'This mobile number is already used by another account. Please log in, or use a different number.');
    }

    public function test_invalid_token_does_not_verify_lead(): void
    {
        $leadId = $this->createLead();

        $this->postJson("/api/v1/leads/{$leadId}/verify", ['token' => 'wrong-token'])
            ->assertStatus(422);

        $this->assertSame('new', Lead::query()->find($leadId)?->status);
        Mail::assertNotQueued(EstimateReadyMail::class);
    }

    public function test_customer_can_set_password_and_login_but_cannot_open_admin(): void
    {
        $leadId = $this->createLead();
        $this->postJson("/api/v1/leads/{$leadId}/verify", [
            'token' => $this->tokenFromVerifyMail(),
        ])->assertOk();

        $setupToken = $this->tokenFromPasswordMail();

        $this->postJson('/api/v1/auth/set-password', [
            'email' => 'guest@example.com',
            'token' => $setupToken,
            'password' => 'password12',
            'password_confirmation' => 'password12',
        ])
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('user.email', 'guest@example.com')
            ->assertJsonStructure(['token']);

        $login = $this->postJson('/api/v1/auth/customer/login', [
            'email' => 'guest@example.com',
            'password' => 'password12',
        ]);

        $login->assertOk()->assertJsonPath('user.role', 'customer');

        $this->postJson('/api/v1/auth/login', [
            'email' => 'guest@example.com',
            'password' => 'password12',
        ])->assertStatus(422);

        Sanctum::actingAs(User::query()->where('email', 'guest@example.com')->firstOrFail());
        $this->getJson('/api/v1/admin/catalogue')->assertForbidden();
        $this->getJson('/api/v1/me/leads')
            ->assertOk()
            ->assertJsonPath('leads.0.id', $leadId)
            ->assertJsonPath('leads.0.estimate.prices_visible', false);
    }

    public function test_register_requires_email_verification_before_login(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'New Customer',
            'email' => 'customer@example.com',
            'mobile' => '9876500001',
            'password' => 'password12',
            'consent' => true,
        ])->assertCreated();

        $this->postJson('/api/v1/auth/customer/login', [
            'email' => 'customer@example.com',
            'password' => 'password12',
        ])->assertStatus(422);

        $this->postJson('/api/v1/auth/verify', [
            'email' => 'customer@example.com',
            'token' => $this->tokenFromVerifyMail(),
        ])->assertOk();

        $this->postJson('/api/v1/auth/customer/login', [
            'email' => 'customer@example.com',
            'password' => 'password12',
        ])->assertOk();
    }

    private function createLead(): int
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

        $response->assertCreated();

        return (int) $response->json('lead_id');
    }

    private function tokenFromVerifyMail(): string
    {
        $token = '';
        Mail::assertQueued(VerifyEmailMail::class, function (VerifyEmailMail $mail) use (&$token) {
            parse_str((string) parse_url($mail->verifyUrl, PHP_URL_QUERY), $query);
            $token = (string) ($query['token'] ?? '');

            return $token !== '';
        });

        return $token;
    }

    private function tokenFromPasswordMail(): string
    {
        $token = '';
        Mail::assertQueued(SetPasswordMail::class, function (SetPasswordMail $mail) use (&$token) {
            parse_str((string) parse_url($mail->setupUrl, PHP_URL_QUERY), $query);
            $token = (string) ($query['token'] ?? '');

            return $token !== '';
        });

        return $token;
    }
}
