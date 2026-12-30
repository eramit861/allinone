<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\Questionnaire;
use App\Models\Service;
use Illuminate\Database\Seeder;

class QuestionnaireSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->forms() as $slug => $questions) {
            $service = Service::query()->where('slug', $slug)->first();
            if (! $service) {
                continue;
            }

            $questionnaire = Questionnaire::query()->updateOrCreate(
                ['service_id' => $service->id, 'version' => 1],
                ['is_active' => true],
            );

            foreach ($questions as $index => $questionData) {
                $question = Question::query()->updateOrCreate(
                    [
                        'questionnaire_id' => $questionnaire->id,
                        'key' => $questionData['key'],
                    ],
                    [
                        'step' => $questionData['step'],
                        'step_title' => $questionData['step_title'],
                        'label' => $questionData['label'],
                        'type' => $questionData['type'],
                        'is_required' => $questionData['required'],
                        'sort_order' => $index + 1,
                        'show_if' => $questionData['show_if'],
                        'help_text' => $questionData['help'],
                    ],
                );

                $question->options()->delete();
                foreach ($questionData['options'] as $optionIndex => $option) {
                    QuestionOption::query()->create([
                        'question_id' => $question->id,
                        'label' => $option['label'],
                        'value' => $option['value'],
                        'sort_order' => $optionIndex + 1,
                    ]);
                }
            }
        }
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    private function forms(): array
    {
        $yesNo = [
            ['label' => 'Yes', 'value' => 'yes'],
            ['label' => 'No', 'value' => 'no'],
        ];
        $bhk = [
            ['label' => '1 BHK', 'value' => '1'],
            ['label' => '2 BHK', 'value' => '2'],
            ['label' => '3 BHK', 'value' => '3'],
            ['label' => '4 BHK or larger', 'value' => '4'],
        ];
        $materials = [
            ['label' => 'Sevrion should bring materials', 'value' => 'sevrion'],
            ['label' => 'We will provide materials', 'value' => 'customer'],
        ];
        $frequency = [
            ['label' => 'One-time', 'value' => 'one_time'],
            ['label' => 'Recurring', 'value' => 'recurring'],
        ];
        $area = [
            ['label' => 'Chandigarh', 'value' => 'Chandigarh'],
            ['label' => 'Mohali', 'value' => 'Mohali'],
            ['label' => 'Kharar', 'value' => 'Kharar'],
            ['label' => 'Panchkula', 'value' => 'Panchkula'],
            ['label' => 'Zirakpur', 'value' => 'Zirakpur'],
        ];
        $gender = [
            ['label' => 'No preference', 'value' => 'any'],
            ['label' => 'Female', 'value' => 'female'],
            ['label' => 'Male', 'value' => 'male'],
        ];

        return [
            'home-cleaning' => [
                $this->q(1, 'Home details', 'area', 'Area', 'select', true, $area),
                $this->q(1, 'Home details', 'bhk', 'Home size', 'select', true, $bhk),
                $this->q(1, 'Home details', 'bathrooms', 'Number of bathrooms', 'number', true),
                $this->q(1, 'Home details', 'balconies', 'Number of balconies', 'number', false),
                $this->q(2, 'Cleaning type', 'clean_type', 'What kind of clean do you need?', 'select', true, [
                    ['label' => 'Regular clean', 'value' => 'regular'],
                    ['label' => 'Deep clean', 'value' => 'deep'],
                    ['label' => 'Empty home, move-in or move-out', 'value' => 'empty'],
                ]),
                $this->q(2, 'Cleaning type', 'pets', 'Are there pets at home?', 'select', true, $yesNo),
                $this->q(2, 'Cleaning type', 'fridge', 'Clean the fridge interior?', 'select', false, $yesNo),
                $this->q(2, 'Cleaning type', 'chimney', 'Wipe the chimney exterior?', 'select', false, $yesNo),
                $this->q(2, 'Cleaning type', 'sofa', 'Shampoo the sofa?', 'select', false, $yesNo),
                $this->q(2, 'Cleaning type', 'beds', 'Make beds with available linen?', 'select', false, $yesNo),
                $this->q(2, 'Cleaning type', 'carpet_sqft', 'Carpet area to shampoo, in sq ft', 'number', false, [], 'Leave blank if not needed.'),
                $this->q(3, 'Visit plan', 'frequency_type', 'One-time or recurring?', 'select', true, $frequency),
                $this->q(3, 'Visit plan', 'visits_per_week', 'Visits per week', 'number', true, [], null, ['key' => 'frequency_type', 'equals' => 'recurring']),
                $this->q(3, 'Visit plan', 'materials_by', 'Who will provide cleaning materials?', 'select', true, $materials),
                $this->q(3, 'Visit plan', 'preferred_date', 'Preferred date', 'date', true),
                $this->q(3, 'Visit plan', 'preferred_time', 'Preferred time', 'time', false),
                $this->q(4, 'Photos and notes', 'notes', 'Anything else we should know?', 'textarea', false),
                $this->q(4, 'Photos and notes', 'photos', 'Photos of the home (optional)', 'photos', false),
            ],
            'office-cleaning' => [
                $this->q(1, 'Office details', 'area', 'Area', 'select', true, $area),
                $this->q(1, 'Office details', 'area_sqft', 'Floor area in sq ft', 'number', true),
                $this->q(1, 'Office details', 'seats', 'Number of workstations', 'number', true),
                $this->q(1, 'Office details', 'washrooms', 'Number of washrooms', 'number', true),
                $this->q(2, 'Scope', 'pantry', 'Is there a pantry to clean?', 'select', true, $yesNo),
                $this->q(2, 'Scope', 'glass', 'Wipe glass partitions and cabin doors?', 'select', true, $yesNo),
                $this->q(2, 'Scope', 'glass_sqft', 'Glass area in sq ft, if known', 'number', false, [], null, ['key' => 'glass', 'equals' => 'yes']),
                $this->q(2, 'Scope', 'fridge', 'Clean the fridge interior?', 'select', false, $yesNo),
                $this->q(2, 'Scope', 'balcony', 'Wash the balcony?', 'select', false, $yesNo),
                $this->q(2, 'Scope', 'carpet', 'Vacuum carpets?', 'select', false, $yesNo),
                $this->q(2, 'Scope', 'shampoo', 'Shampoo chairs or carpet?', 'select', false, $yesNo),
                $this->q(2, 'Scope', 'post_renovation', 'Is this after renovation or painting?', 'select', false, $yesNo),
                $this->q(3, 'Visit plan', 'timing', 'When should the visit happen?', 'select', true, [
                    ['label' => 'During working hours', 'value' => 'working_hours'],
                    ['label' => 'After staff leave', 'value' => 'after_hours'],
                ]),
                $this->q(3, 'Visit plan', 'frequency_type', 'One-time or recurring?', 'select', true, $frequency),
                $this->q(3, 'Visit plan', 'visits_per_week', 'Visits per week', 'number', true, [], null, ['key' => 'frequency_type', 'equals' => 'recurring']),
                $this->q(3, 'Visit plan', 'materials_by', 'Who will provide cleaning materials?', 'select', true, $materials),
                $this->q(3, 'Visit plan', 'preferred_date', 'Preferred start date', 'date', true),
                $this->q(4, 'Photos and notes', 'notes', 'Anything else we should know?', 'textarea', false),
                $this->q(4, 'Photos and notes', 'photos', 'Photos of the office (optional)', 'photos', false),
            ],
            'car-cleaning' => [
                $this->q(1, 'Vehicle', 'area', 'Area', 'select', true, $area),
                $this->q(1, 'Vehicle', 'vehicle_type', 'Vehicle type', 'select', true, [
                    ['label' => 'Hatchback', 'value' => 'hatchback'],
                    ['label' => 'Sedan', 'value' => 'sedan'],
                    ['label' => 'SUV', 'value' => 'suv'],
                ]),
                $this->q(1, 'Vehicle', 'vehicle_count', 'How many vehicles?', 'number', true),
                $this->q(2, 'Wash type', 'wash_type', 'What should we clean?', 'select', true, [
                    ['label' => 'Exterior only', 'value' => 'exterior'],
                    ['label' => 'Interior only', 'value' => 'interior'],
                    ['label' => 'Exterior and interior', 'value' => 'both'],
                ]),
                $this->q(2, 'Wash type', 'pets', 'Pet hair inside?', 'select', false, $yesNo),
                $this->q(2, 'Wash type', 'mud', 'Heavy mud or stains?', 'select', false, $yesNo),
                $this->q(2, 'Wash type', 'seat_shampoo', 'Shampoo the seats?', 'select', false, $yesNo),
                $this->q(2, 'Wash type', 'engine', 'Wipe the engine bay?', 'select', false, $yesNo),
                $this->q(3, 'Visit plan', 'frequency_type', 'One-time or recurring?', 'select', true, $frequency),
                $this->q(3, 'Visit plan', 'visits_per_week', 'Visits per week', 'number', true, [], null, ['key' => 'frequency_type', 'equals' => 'recurring']),
                $this->q(3, 'Visit plan', 'materials_by', 'Who will provide cleaning materials?', 'select', true, $materials),
                $this->q(3, 'Visit plan', 'preferred_date', 'Preferred date', 'date', true),
                $this->q(3, 'Visit plan', 'preferred_time', 'Preferred time', 'time', false),
                $this->q(4, 'Photos and notes', 'notes', 'Parking notes or access details', 'textarea', false),
                $this->q(4, 'Photos and notes', 'photos', 'Photos of the vehicle (optional)', 'photos', false),
            ],
            'maid-service' => [
                $this->q(1, 'Home details', 'area', 'Area', 'select', true, $area),
                $this->q(1, 'Home details', 'bhk', 'Home size', 'select', true, $bhk),
                $this->q(1, 'Home details', 'bathrooms', 'Number of bathrooms', 'number', true),
                $this->q(1, 'Home details', 'balconies', 'Number of balconies', 'number', false),
                $this->q(1, 'Home details', 'family_size', 'People living at home', 'number', true),
                $this->q(2, 'Duties', 'duties', 'Which duties do you need?', 'multiselect', true, [
                    ['label' => 'Sweeping', 'value' => 'sweep'],
                    ['label' => 'Wet mopping', 'value' => 'mop'],
                    ['label' => 'Utensil wash', 'value' => 'utensils'],
                    ['label' => 'Dusting', 'value' => 'dust'],
                    ['label' => 'Bathroom wipe', 'value' => 'bathroom'],
                    ['label' => 'Bed making', 'value' => 'beds'],
                    ['label' => 'Laundry wash, dry and fold', 'value' => 'laundry'],
                    ['label' => 'Clothes folding only', 'value' => 'fold'],
                    ['label' => 'Simple cooking', 'value' => 'cooking'],
                    ['label' => 'Weekly balcony wash', 'value' => 'balcony'],
                ]),
                $this->q(2, 'Duties', 'cooking_type', 'Cooking type', 'select', true, [
                    ['label' => 'Vegetarian', 'value' => 'veg'],
                    ['label' => 'Non-vegetarian', 'value' => 'non_veg'],
                ], null, ['key' => 'duties', 'contains' => 'cooking']),
                $this->q(2, 'Duties', 'meals_per_day', 'Meals or utensil loads per day', 'number', false),
                $this->q(3, 'Schedule', 'visits_per_day', 'Visits per day', 'select', true, [
                    ['label' => 'Once a day', 'value' => '1'],
                    ['label' => 'Twice a day', 'value' => '2'],
                ]),
                $this->q(3, 'Schedule', 'days_per_week', 'Days per week (Sunday is off)', 'number', true, [], 'Maximum 6 days. Sunday is weekly off.'),
                $this->q(3, 'Schedule', 'staff_gender', 'Preferred staff gender', 'select', false, $gender),
                $this->q(3, 'Schedule', 'materials_by', 'Who will provide cleaning materials?', 'select', true, $materials),
                $this->q(3, 'Schedule', 'preferred_date', 'Preferred start date', 'date', true),
                $this->q(4, 'Photos and notes', 'notes', 'Anything else we should know?', 'textarea', false),
                $this->q(4, 'Photos and notes', 'photos', 'Photos of the home (optional)', 'photos', false),
            ],
            'full-time-maid' => [
                $this->q(1, 'Cover type', 'area', 'Area', 'select', true, $area),
                $this->q(1, 'Cover type', 'cover_type', 'What cover do you need?', 'select', true, [
                    ['label' => 'Live-out, 12-hour day', 'value' => 'live_out_12'],
                    ['label' => 'Live-in', 'value' => 'live_in'],
                    ['label' => '24-hour cover', 'value' => '24h'],
                ]),
                $this->q(1, 'Cover type', 'shift_count', 'How many staff for 24-hour cover?', 'select', true, [
                    ['label' => '2 staff, 12-hour shifts', 'value' => '2'],
                    ['label' => '3 staff, 8-hour shifts', 'value' => '3'],
                ], '24-hour cover always uses 2 or 3 staff in shifts.', ['key' => 'cover_type', 'equals' => '24h']),
                $this->q(2, 'Duties', 'cooking', 'Include cooking duty?', 'select', true, $yesNo),
                $this->q(2, 'Duties', 'cooking_hours', 'Cooking hours per day', 'number', true, [], null, ['key' => 'cooking', 'equals' => 'yes']),
                $this->q(2, 'Duties', 'child_elder', 'Need child or elder support? This is non-medical.', 'select', true, $yesNo),
                $this->q(2, 'Duties', 'care_hours', 'Support hours per day', 'number', true, [], null, ['key' => 'child_elder', 'equals' => 'yes']),
                $this->q(2, 'Duties', 'sunday_replacement', 'Need Sunday replacement cover?', 'select', true, $yesNo),
                $this->q(3, 'Staffing', 'staff_gender', 'Preferred staff gender', 'select', false, $gender),
                $this->q(3, 'Staffing', 'preferred_date', 'Preferred start date', 'date', true),
                $this->q(3, 'Staffing', 'notes', 'Anything else we should know?', 'textarea', false),
            ],
            'house-shifting' => [
                $this->q(1, 'Move details', 'area', 'Area for GST', 'select', true, $area),
                $this->q(1, 'Move details', 'bhk', 'Home size', 'select', true, $bhk),
                $this->q(1, 'Move details', 'from_city', 'Moving from', 'select', true, $area),
                $this->q(1, 'Move details', 'to_city', 'Moving to', 'select', true, $area),
                $this->q(1, 'Move details', 'preferred_date', 'Preferred moving date', 'date', true),
                $this->q(2, 'Access', 'from_floor', 'Floor at pickup', 'number', true),
                $this->q(2, 'Access', 'from_lift', 'Lift available at pickup?', 'select', true, $yesNo),
                $this->q(2, 'Access', 'to_floor', 'Floor at drop', 'number', true),
                $this->q(2, 'Access', 'to_lift', 'Lift available at drop?', 'select', true, $yesNo),
                $this->q(3, 'Packing', 'packing', 'Need packing?', 'select', true, $yesNo),
                $this->q(3, 'Packing', 'materials_by', 'Who will provide packing materials?', 'select', true, $materials, null, ['key' => 'packing', 'equals' => 'yes']),
                $this->q(3, 'Packing', 'large_appliances', 'Need help with large appliances?', 'select', true, $yesNo),
                $this->q(3, 'Packing', 'dismantle', 'Dismantle and reassemble a bed or table?', 'select', true, $yesNo),
                $this->q(4, 'Photos and notes', 'notes', 'Large items, parking, or society rules', 'textarea', false),
                $this->q(4, 'Photos and notes', 'photos', 'Photos of large items (optional)', 'photos', false),
            ],
            'catering' => [
                $this->q(1, 'Event', 'area', 'Area', 'select', true, $area),
                $this->q(1, 'Event', 'guests', 'Number of guests', 'number', true, [], 'Minimum estimate uses 10 plates.'),
                $this->q(1, 'Event', 'preferred_date', 'Event date', 'date', true),
                $this->q(1, 'Event', 'preferred_time', 'Serving time', 'time', false),
                $this->q(2, 'Menu and service', 'cutlery', 'Include cutlery with each plate?', 'select', true, $yesNo),
                $this->q(2, 'Menu and service', 'serving', 'Delivery or on-site serving?', 'select', true, [
                    ['label' => 'Delivery only', 'value' => 'delivery'],
                    ['label' => 'On-site serving', 'value' => 'serving'],
                ]),
                $this->q(2, 'Menu and service', 'serving_hours', 'Serving hours, if known', 'number', false, [], null, ['key' => 'serving', 'equals' => 'serving']),
                $this->q(2, 'Menu and service', 'live_counter', 'Need a live counter?', 'select', true, $yesNo),
                $this->q(2, 'Menu and service', 'live_counter_hours', 'Live counter hours', 'number', true, [], null, ['key' => 'live_counter', 'equals' => 'yes']),
                $this->q(3, 'Photos and notes', 'notes', 'Venue notes or dietary requests', 'textarea', false),
                $this->q(3, 'Photos and notes', 'photos', 'Photos of the venue (optional)', 'photos', false),
            ],
        ];
    }

    /**
     * @param  list<array{label: string, value: string}>  $options
     * @param  array<string, string>|null  $showIf
     * @return array<string, mixed>
     */
    private function q(
        int $step,
        string $stepTitle,
        string $key,
        string $label,
        string $type,
        bool $required,
        array $options = [],
        ?string $help = null,
        ?array $showIf = null,
    ): array {
        return [
            'step' => $step,
            'step_title' => $stepTitle,
            'key' => $key,
            'label' => $label,
            'type' => $type,
            'required' => $required,
            'options' => $options,
            'help' => $help,
            'show_if' => $showIf,
        ];
    }
}
