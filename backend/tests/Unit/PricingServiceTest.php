<?php

namespace Tests\Unit;

use App\Models\Category;
use App\Models\HourlyRate;
use App\Models\PricingSetting;
use App\Models\Service;
use App\Models\Task;
use App\Services\PricingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PricingServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_labour_uses_minutes_staff_and_hourly_rate(): void
    {
        $this->seedPricing();
        $task = $this->makeTask(typicalMinutes: 30, staff: 1, materials: 0);

        $price = app(PricingService::class)->priceTask($task, 1, true, 0, 'Chandigarh');

        $this->assertSame(10000, $price['labour_paise']);
        $this->assertSame(2500, $price['margin_paise']);
        $this->assertSame(1125, $price['cgst_paise']);
        $this->assertSame(1125, $price['utgst_paise']);
        $this->assertSame(0, $price['sgst_paise']);
        $this->assertSame(14750, $price['total_paise']);
        $this->assertSame('CGST+UTGST', $price['tax_split']);
    }

    public function test_customer_materials_can_be_excluded(): void
    {
        $this->seedPricing();
        $task = $this->makeTask(typicalMinutes: 30, staff: 1, materials: 2000);

        $with = app(PricingService::class)->priceTask($task, 1, true, 0, 'Mohali');
        $without = app(PricingService::class)->priceTask($task, 1, false, 0, 'Mohali');

        $this->assertSame(2000, $with['materials_paise']);
        $this->assertSame(0, $without['materials_paise']);
        $this->assertSame('CGST+SGST', $with['tax_split']);
        $this->assertGreaterThan($without['total_paise'], $with['total_paise']);

        $kharar = app(PricingService::class)->priceTask($task, 1, true, 0, 'Kharar');
        $zirakpur = app(PricingService::class)->priceTask($task, 1, true, 0, 'Zirakpur');
        $this->assertSame('CGST+SGST', $kharar['tax_split']);
        $this->assertSame('CGST+SGST', $zirakpur['tax_split']);
    }

    public function test_travel_is_zero_unless_added(): void
    {
        $this->seedPricing();
        $task = $this->makeTask(typicalMinutes: 60, staff: 1, materials: 0);

        $local = app(PricingService::class)->priceTask($task, 1, true, 0, 'Panchkula');
        $travel = app(PricingService::class)->priceTask($task, 1, true, 15000, 'Panchkula');

        $this->assertSame(0, $local['travel_paise']);
        $this->assertSame(15000, $travel['travel_paise']);
    }

    private function seedPricing(): void
    {
        PricingSetting::query()->create([
            'margin_percent' => 25,
            'gst_percent' => 18,
            'cgst_percent' => 9,
            'utgst_percent' => 9,
            'sgst_percent' => 9,
            'default_travel_paise' => 0,
        ]);

        HourlyRate::query()->create([
            'key' => 'cleaning',
            'label' => 'Cleaning',
            'rate_paise' => 20000,
            'approval_status' => 'draft',
        ]);
    }

    private function makeTask(float $typicalMinutes, int $staff, int $materials): Task
    {
        $category = Category::query()->create([
            'name' => 'Cleaning',
            'slug' => 'cleaning',
        ]);

        $service = Service::query()->create([
            'category_id' => $category->id,
            'name' => 'Home Cleaning',
            'slug' => 'home-cleaning',
            'hourly_rate_key' => 'cleaning',
        ]);

        $task = Task::query()->create([
            'service_id' => $service->id,
            'name' => 'Bathroom clean',
            'slug' => 'bathroom-clean',
            'unit' => 'bathroom',
            'min_minutes' => $typicalMinutes,
            'max_minutes' => $typicalMinutes,
            'typical_minutes' => $typicalMinutes,
            'staff_required' => $staff,
            'skill' => 'cleaning',
            'material_cost_paise' => $materials,
        ]);

        return $task->load('service');
    }
}
