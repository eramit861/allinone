<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\HourlyRate;
use App\Models\PricingSetting;
use App\Models\Service;
use App\Models\Task;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CatalogueSeeder extends Seeder
{
    public function run(): void
    {
        PricingSetting::query()->updateOrCreate(['id' => 1], [
            'margin_percent' => 25,
            'gst_percent' => 18,
            'cgst_percent' => 9,
            'utgst_percent' => 9,
            'sgst_percent' => 9,
            'default_travel_paise' => 0,
        ]);

        $rates = [
            ['key' => 'cleaning', 'label' => 'Cleaning', 'rate_paise' => 20000],
            ['key' => 'maid', 'label' => 'Maid and cooking', 'rate_paise' => 18000],
            ['key' => 'car', 'label' => 'Car cleaning', 'rate_paise' => 18000],
            ['key' => 'shifting', 'label' => 'Shifting labour', 'rate_paise' => 25000],
            ['key' => 'catering', 'label' => 'Catering staff', 'rate_paise' => 20000],
        ];

        foreach ($rates as $rate) {
            HourlyRate::query()->updateOrCreate(['key' => $rate['key']], [
                ...$rate,
                'approval_status' => 'draft',
            ]);
        }

        foreach ($this->catalogue() as $categoryIndex => $categoryData) {
            $category = Category::query()->updateOrCreate(
                ['slug' => $categoryData['slug']],
                [
                    'name' => $categoryData['name'],
                    'sort_order' => $categoryIndex + 1,
                    'is_active' => true,
                ],
            );

            foreach ($categoryData['services'] as $serviceIndex => $serviceData) {
                $service = Service::query()->updateOrCreate(
                    ['slug' => $serviceData['slug']],
                    [
                        'category_id' => $category->id,
                        'name' => $serviceData['name'],
                        'hourly_rate_key' => $serviceData['rate'],
                        'sort_order' => $serviceIndex + 1,
                        'is_active' => true,
                    ],
                );

                foreach ($serviceData['tasks'] as $taskData) {
                    Task::query()->updateOrCreate(
                        [
                            'service_id' => $service->id,
                            'slug' => Str::slug($taskData['name']),
                        ],
                        [
                            'name' => $taskData['name'],
                            'unit' => $taskData['unit'],
                            'min_minutes' => $taskData['min'],
                            'max_minutes' => $taskData['max'],
                            'typical_minutes' => $taskData['typical'],
                            'staff_required' => $taskData['staff'],
                            'skill' => $taskData['skill'],
                            'frequency' => $taskData['frequency'],
                            'is_addon' => $taskData['addon'],
                            'is_active' => true,
                            'material_cost_paise' => $taskData['materials'],
                            'materials_optional' => $taskData['materials_optional'],
                            'approval_status' => 'draft',
                            'approved_at' => null,
                            'approved_by' => null,
                        ],
                    );
                }
            }
        }
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function catalogue(): array
    {
        return [
            [
                'name' => 'Cleaning',
                'slug' => 'cleaning',
                'services' => [
                    $this->service('Office Cleaning', 'office-cleaning', 'cleaning', [
                        $this->task('Floor sweep and wet mop', 'sq ft', 0.08, 0.16, 0.12, 1, 'cleaning', 'weekly', false, 15, true),
                        $this->task('Workstation and cabin dusting', 'per visit', 15, 35, 25, 1, 'cleaning', 'weekly', false, 800, true),
                        $this->task('Washroom clean', 'bathroom', 12, 25, 18, 1, 'cleaning', 'weekly', false, 1200, true),
                        $this->task('Pantry slab, sink and exteriors', 'per visit', 12, 25, 18, 1, 'cleaning', 'weekly', false, 1000, true),
                        $this->task('Glass partition and cabin door wipe', 'sq ft', 0.20, 0.40, 0.30, 1, 'cleaning', 'weekly', false, 20, true),
                        $this->task('Reception and common-area tidy', 'per visit', 10, 20, 15, 1, 'cleaning', 'weekly', false, 500, true),
                        $this->task('Indoor bin emptying', 'per visit', 5, 12, 8, 1, 'cleaning', 'weekly', false, 400, true),
                        $this->task('After-hours visit buffer', 'per visit', 10, 20, 15, 1, 'cleaning', 'as_needed', true, 0, true),
                        $this->task('Fridge interior', 'per visit', 15, 30, 20, 1, 'cleaning', 'as_needed', true, 800, true),
                        $this->task('Carpet vacuum', 'sq ft', 0.10, 0.20, 0.15, 1, 'cleaning', 'as_needed', true, 5, true),
                        $this->task('Balcony wash', 'per visit', 15, 30, 20, 1, 'cleaning', 'as_needed', true, 800, true),
                        $this->task('Chair or carpet shampoo', 'sq ft', 0.40, 0.80, 0.60, 1, 'cleaning', 'as_needed', true, 150, true),
                        $this->task('Post-renovation dust reset', 'sq ft', 0.20, 0.40, 0.30, 2, 'cleaning', 'one_time', true, 25, true),
                    ]),
                    $this->service('Home Cleaning', 'home-cleaning', 'cleaning', [
                        $this->task('Regular room dust, sweep and mop', 'room', 18, 35, 25, 1, 'cleaning', 'one_time', false, 800, true),
                        $this->task('Deep room clean: fans, tracks, skirting', 'room', 35, 60, 45, 1, 'cleaning', 'one_time', false, 1200, true),
                        $this->task('Bathroom clean', 'bathroom', 15, 30, 22, 1, 'cleaning', 'one_time', false, 1500, true),
                        $this->task('Kitchen slab, hob exterior, sink, tiles', 'room', 20, 40, 30, 1, 'cleaning', 'one_time', false, 1200, true),
                        $this->task('Deep kitchen grease clean', 'room', 40, 70, 55, 1, 'cleaning', 'one_time', false, 2000, true),
                        $this->task('Balcony sweep and wash', 'room', 12, 25, 18, 1, 'cleaning', 'as_needed', true, 800, true),
                        $this->task('Bed making with available linen', 'room', 4, 8, 6, 1, 'cleaning', 'as_needed', true, 0, true),
                        $this->task('Indoor bins and visible tidy', 'per visit', 6, 12, 8, 1, 'cleaning', 'one_time', false, 400, true),
                        $this->task('Fridge interior', 'per visit', 15, 30, 20, 1, 'cleaning', 'as_needed', true, 800, true),
                        $this->task('Chimney exterior wipe', 'per visit', 10, 20, 15, 1, 'cleaning', 'as_needed', true, 600, true),
                        $this->task('Sofa shampoo', 'per visit', 40, 80, 60, 1, 'cleaning', 'as_needed', true, 4000, true),
                        $this->task('Carpet shampoo', 'sq ft', 0.40, 0.80, 0.60, 1, 'cleaning', 'as_needed', true, 150, true),
                        $this->task('Move-in or move-out empty-home clean', 'room', 30, 55, 40, 2, 'cleaning', 'one_time', false, 1200, true),
                        $this->task('Pet-hair extra', 'per visit', 15, 35, 25, 1, 'cleaning', 'as_needed', true, 1000, true),
                    ]),
                    $this->service('Car Cleaning', 'car-cleaning', 'car', [
                        $this->task('Exterior wash and dry, hatchback', 'vehicle', 25, 40, 30, 1, 'car', 'as_needed', false, 2500, true),
                        $this->task('Exterior wash and dry, sedan', 'vehicle', 30, 45, 35, 1, 'car', 'as_needed', false, 3000, true),
                        $this->task('Exterior wash and dry, SUV', 'vehicle', 35, 55, 45, 1, 'car', 'as_needed', false, 3500, true),
                        $this->task('Interior vacuum and wipe, hatchback', 'vehicle', 25, 45, 35, 1, 'car', 'as_needed', false, 2000, true),
                        $this->task('Interior vacuum and wipe, sedan', 'vehicle', 30, 50, 40, 1, 'car', 'as_needed', false, 2200, true),
                        $this->task('Interior vacuum and wipe, SUV', 'vehicle', 40, 65, 50, 1, 'car', 'as_needed', false, 2800, true),
                        $this->task('Glass, mirrors and number plate', 'vehicle', 8, 15, 10, 1, 'car', 'as_needed', false, 500, true),
                        $this->task('Wheels and tyre walls', 'vehicle', 8, 15, 12, 1, 'car', 'as_needed', false, 800, true),
                        $this->task('Pet-hair interior extra', 'vehicle', 15, 35, 25, 1, 'car', 'as_needed', true, 1200, true),
                        $this->task('Mud or stain extra', 'vehicle', 15, 40, 25, 1, 'car', 'as_needed', true, 1500, true),
                        $this->task('Seat shampoo', 'vehicle', 40, 80, 60, 1, 'car', 'as_needed', true, 4000, true),
                        $this->task('Engine bay wipe, if agreed', 'vehicle', 20, 40, 30, 1, 'car', 'as_needed', true, 2000, true),
                    ]),
                ],
            ],
            [
                'name' => 'Household help',
                'slug' => 'household-help',
                'services' => [
                    $this->service('Maid Service', 'maid-service', 'maid', [
                        $this->task('Sweeping agreed rooms', 'room', 6, 12, 8, 1, 'maid', 'daily', false, 200, true),
                        $this->task('Wet mopping agreed rooms', 'room', 8, 15, 10, 1, 'maid', 'daily', false, 300, true),
                        $this->task('Utensil wash and kitchen tidy', 'utensil load', 15, 35, 25, 1, 'maid', 'daily', false, 600, true),
                        $this->task('Dusting reachable surfaces', 'room', 6, 12, 8, 1, 'maid', 'daily', false, 200, true),
                        $this->task('Bathroom wipe', 'bathroom', 8, 15, 12, 1, 'maid', 'daily', true, 600, true),
                        $this->task('Bed making', 'room', 4, 8, 5, 1, 'maid', 'daily', true, 0, true),
                        $this->task('Laundry wash, dry and fold', 'per visit', 20, 45, 30, 1, 'maid', 'daily', true, 800, true),
                        $this->task('Clothes folding only', 'per visit', 10, 20, 15, 1, 'maid', 'daily', true, 0, true),
                        $this->task('Simple cooking, veg', 'person', 12, 25, 18, 1, 'cooking', 'daily', true, 0, true),
                        $this->task('Simple cooking, non-veg', 'person', 15, 30, 22, 1, 'cooking', 'daily', true, 0, true),
                        $this->task('Balcony wash weekly', 'room', 12, 25, 18, 1, 'maid', 'weekly', true, 600, true),
                    ]),
                    $this->service('Full-Time Maid', 'full-time-maid', 'maid', [
                        $this->task('Live-out 12-hour day cover', 'hour', 60, 60, 60, 1, 'maid', 'daily', false, 0, true),
                        $this->task('Live-in weekday cover, excluding sleep rest', 'hour', 60, 60, 60, 1, 'maid', 'daily', false, 0, true),
                        $this->task('24-hour cover, shift A', 'hour', 60, 60, 60, 1, 'care', 'daily', false, 0, true),
                        $this->task('24-hour cover, shift B', 'hour', 60, 60, 60, 1, 'care', 'daily', false, 0, true),
                        $this->task('24-hour cover, shift C, if used', 'hour', 60, 60, 60, 1, 'care', 'daily', true, 0, true),
                        $this->task('Cooking duty block', 'hour', 60, 60, 60, 1, 'cooking', 'daily', true, 0, true),
                        $this->task('Child or elder support, non-medical', 'hour', 60, 60, 60, 1, 'care', 'daily', true, 0, true),
                        $this->task('Sunday weekly off replacement', 'hour', 60, 60, 60, 1, 'maid', 'weekly', true, 0, true),
                    ]),
                ],
            ],
            [
                'name' => 'Relocation',
                'slug' => 'relocation',
                'services' => [
                    $this->service('House Shifting', 'house-shifting', 'shifting', [
                        $this->task('Packing household goods', 'room', 40, 80, 60, 2, 'shifting', 'one_time', true, 8000, true),
                        $this->task('Furniture wrapping', 'per visit', 30, 70, 45, 2, 'shifting', 'one_time', true, 6000, true),
                        $this->task('Loading', 'hour', 60, 60, 60, 3, 'shifting', 'one_time', false, 0, true),
                        $this->task('Local transport labour during travel', 'hour', 60, 60, 60, 3, 'shifting', 'one_time', false, 0, true),
                        $this->task('Unloading and room placement', 'hour', 60, 60, 60, 3, 'shifting', 'one_time', false, 0, true),
                        $this->task('Stair carry, no lift, per floor', 'per visit', 20, 45, 30, 3, 'shifting', 'one_time', true, 0, true),
                        $this->task('Large appliance handling', 'per visit', 20, 40, 30, 3, 'shifting', 'one_time', true, 2000, true),
                        $this->task('Dismantle and reassemble bed or table', 'per visit', 30, 70, 45, 2, 'shifting', 'one_time', true, 1000, true),
                        $this->task('Packing materials kit, 1BHK', 'per visit', 0, 0, 0, 0, 'shifting', 'one_time', true, 45000, true),
                        $this->task('Packing materials kit, 2BHK', 'per visit', 0, 0, 0, 0, 'shifting', 'one_time', true, 75000, true),
                        $this->task('Packing materials kit, 3BHK', 'per visit', 0, 0, 0, 0, 'shifting', 'one_time', true, 110000, true),
                    ]),
                ],
            ],
            [
                'name' => 'Catering',
                'slug' => 'catering',
                'services' => [
                    $this->service('Catering', 'catering', 'catering', [
                        $this->task('Veg plate: dal makhani, paneer, mix veg, raita, salad, chapati, water', 'plate', 4, 8, 6, 1, 'catering', 'one_time', false, 45000, false),
                        $this->task('Cutlery included with plate', 'plate', 0, 0, 0, 0, 'catering', 'one_time', true, 10000, true),
                        $this->task('On-site serving staff', 'hour', 60, 60, 60, 1, 'catering', 'one_time', true, 0, true),
                        $this->task('Delivery only, no serving', 'per visit', 30, 60, 45, 1, 'catering', 'one_time', true, 8000, true),
                        $this->task('Basic serving setup', 'per visit', 20, 40, 30, 1, 'catering', 'one_time', true, 4000, true),
                        $this->task('Live counter, if agreed', 'hour', 60, 60, 60, 2, 'catering', 'one_time', true, 15000, true),
                    ]),
                ],
            ],
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $tasks
     * @return array<string, mixed>
     */
    private function service(string $name, string $slug, string $rate, array $tasks): array
    {
        return compact('name', 'slug', 'rate', 'tasks');
    }

    /**
     * @return array<string, mixed>
     */
    private function task(
        string $name,
        string $unit,
        float $min,
        float $max,
        float $typical,
        int $staff,
        string $skill,
        string $frequency,
        bool $addon,
        int $materials,
        bool $materialsOptional,
    ): array {
        return [
            'name' => $name,
            'unit' => $unit,
            'min' => $min,
            'max' => $max,
            'typical' => $typical,
            'staff' => $staff,
            'skill' => $skill,
            'frequency' => $frequency,
            'addon' => $addon,
            'materials' => $materials,
            'materials_optional' => $materialsOptional,
        ];
    }
}
