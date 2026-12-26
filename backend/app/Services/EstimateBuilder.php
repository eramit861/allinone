<?php

namespace App\Services;

use App\Models\HourlyRate;
use App\Models\Service;
use App\Models\Task;
use Illuminate\Validation\ValidationException;

class EstimateBuilder
{
    public function __construct(private PricingService $pricing) {}

    /**
     * @param  array<string, mixed>  $answers
     * @return array<string, mixed>
     */
    public function build(Service $service, array $answers, bool $revealDraftPrices = false): array
    {
        $service->loadMissing('tasks.service');
        $tasks = $service->tasks->keyBy('slug');
        $area = $this->string($answers, 'area', 'Chandigarh');
        $includeMaterials = $this->string($answers, 'materials_by', 'sevrion') !== 'customer';

        $mapped = match ($service->slug) {
            'home-cleaning' => $this->homeCleaning($answers),
            'office-cleaning' => $this->officeCleaning($answers),
            'car-cleaning' => $this->carCleaning($answers),
            'maid-service' => $this->maidService($answers),
            'full-time-maid' => $this->fullTimeMaid($answers),
            'house-shifting' => $this->houseShifting($answers),
            'catering' => $this->catering($answers),
            default => throw ValidationException::withMessages([
                'service' => 'This service does not have an estimate yet.',
            ]),
        };

        $lines = [];
        $minutesMin = 0.0;
        $minutesTypical = 0.0;
        $minutesMax = 0.0;
        $oneTimeMin = 0;
        $oneTimeTypical = 0;
        $oneTimeMax = 0;
        $allApproved = true;

        $rate = HourlyRate::query()->where('key', $service->hourly_rate_key)->first();
        if (! $rate?->isApproved()) {
            $allApproved = false;
        }

        foreach ($mapped['items'] as $item) {
            /** @var Task|null $task */
            $task = $tasks->get($item['slug']);
            if (! $task || ! $task->is_active || $item['quantity'] <= 0) {
                continue;
            }

            if (! $task->isApproved()) {
                $allApproved = false;
            }

            $qty = (float) $item['quantity'];
            $lineMin = (float) $task->min_minutes * $qty;
            $lineTypical = (float) $task->typical_minutes * $qty;
            $lineMax = (float) $task->max_minutes * $qty;
            $useMaterials = $includeMaterials || ! $task->materials_optional;

            $priceMin = $this->pricing->priceMinutes($task, $lineMin, $qty, $useMaterials, 0, $area);
            $priceTypical = $this->pricing->priceMinutes($task, $lineTypical, $qty, $useMaterials, 0, $area);
            $priceMax = $this->pricing->priceMinutes($task, $lineMax, $qty, $useMaterials, 0, $area);

            $minutesMin += $lineMin;
            $minutesTypical += $lineTypical;
            $minutesMax += $lineMax;
            $oneTimeMin += $priceMin['total_paise'];
            $oneTimeTypical += $priceTypical['total_paise'];
            $oneTimeMax += $priceMax['total_paise'];

            $lines[] = [
                'slug' => $task->slug,
                'name' => $task->name,
                'unit' => $task->unit,
                'quantity' => $qty,
                'staff_required' => $task->staff_required,
                'minutes_min' => round($lineMin, 2),
                'minutes_typical' => round($lineTypical, 2),
                'minutes_max' => round($lineMax, 2),
                'materials_included' => $useMaterials && $task->material_cost_paise > 0,
                'price_min_paise' => $priceMin['total_paise'],
                'price_typical_paise' => $priceTypical['total_paise'],
                'price_max_paise' => $priceMax['total_paise'],
            ];
        }

        $visits = (float) $mapped['visits_per_month'];
        $monthly = $mapped['billing'] === 'monthly';
        $pricesVisible = $revealDraftPrices || $allApproved;

        $assumptions = array_values(array_unique(array_merge($mapped['assumptions'], [
            'Travel is not included. If the assigned person is not from the same area, travel is added at agreement time.',
            'Sunday is a weekly off for maids and household staff.',
            'The first visit is a trial. If you continue, 15 days advance is required.',
            'Cancellation has no refund.',
            'This is an estimate from the answers you shared. The final quote is confirmed after we review the job.',
        ])));

        $payload = [
            'service' => $service->slug,
            'prices_visible' => $pricesVisible,
            'billing' => $mapped['billing'],
            'minutes_min' => round($minutesMin, 2),
            'minutes_typical' => round($minutesTypical, 2),
            'minutes_max' => round($minutesMax, 2),
            'visits_per_month' => $monthly ? $visits : 1,
            'assumptions' => $assumptions,
            'lines' => array_map(function (array $line) use ($pricesVisible) {
                if ($pricesVisible) {
                    return $line;
                }

                unset($line['price_min_paise'], $line['price_typical_paise'], $line['price_max_paise']);

                return $line;
            }, $lines),
            'quote_note' => $pricesVisible
                ? 'This range uses the current approved rates. We confirm the final quote before work starts.'
                : 'We will confirm the rupee quote after reviewing your answers. Public pages do not display rates.',
        ];

        if ($pricesVisible) {
            if ($monthly) {
                $payload['monthly_min_paise'] = (int) round($oneTimeMin * $visits);
                $payload['monthly_typical_paise'] = (int) round($oneTimeTypical * $visits);
                $payload['monthly_max_paise'] = (int) round($oneTimeMax * $visits);
                $payload['one_time_min_paise'] = null;
                $payload['one_time_typical_paise'] = null;
                $payload['one_time_max_paise'] = null;
            } else {
                $payload['one_time_min_paise'] = $oneTimeMin;
                $payload['one_time_typical_paise'] = $oneTimeTypical;
                $payload['one_time_max_paise'] = $oneTimeMax;
                $payload['monthly_min_paise'] = null;
                $payload['monthly_typical_paise'] = null;
                $payload['monthly_max_paise'] = null;
            }
        }

        $payload['_store'] = [
            'prices_visible' => $pricesVisible,
            'minutes_min' => $payload['minutes_min'],
            'minutes_typical' => $payload['minutes_typical'],
            'minutes_max' => $payload['minutes_max'],
            'one_time_min_paise' => $monthly ? null : $oneTimeMin,
            'one_time_max_paise' => $monthly ? null : $oneTimeMax,
            'monthly_min_paise' => $monthly ? (int) round($oneTimeMin * $visits) : null,
            'monthly_max_paise' => $monthly ? (int) round($oneTimeMax * $visits) : null,
            'assumptions' => $assumptions,
            'lines' => $lines,
        ];

        return $payload;
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function homeCleaning(array $answers): array
    {
        $rooms = $this->roomsFromBhk($answers);
        $bathrooms = max(1, $this->number($answers, 'bathrooms', 1));
        $balconies = max(0, $this->number($answers, 'balconies', 0));
        $type = $this->string($answers, 'clean_type', 'regular');
        $items = [];

        if ($type === 'empty') {
            $items[] = ['slug' => 'move-in-or-move-out-empty-home-clean', 'quantity' => $rooms];
        } elseif ($type === 'deep') {
            $items[] = ['slug' => 'deep-room-clean-fans-tracks-skirting', 'quantity' => $rooms];
            $items[] = ['slug' => 'deep-kitchen-grease-clean', 'quantity' => 1];
        } else {
            $items[] = ['slug' => 'regular-room-dust-sweep-and-mop', 'quantity' => $rooms];
            $items[] = ['slug' => 'kitchen-slab-hob-exterior-sink-tiles', 'quantity' => 1];
        }

        $items[] = ['slug' => 'bathroom-clean', 'quantity' => $bathrooms];
        $items[] = ['slug' => 'indoor-bins-and-visible-tidy', 'quantity' => 1];

        if ($balconies > 0) {
            $items[] = ['slug' => 'balcony-sweep-and-wash', 'quantity' => $balconies];
        }
        if ($this->yes($answers, 'pets')) {
            $items[] = ['slug' => 'pet-hair-extra', 'quantity' => 1];
        }
        if ($this->yes($answers, 'fridge')) {
            $items[] = ['slug' => 'fridge-interior', 'quantity' => 1];
        }
        if ($this->yes($answers, 'chimney')) {
            $items[] = ['slug' => 'chimney-exterior-wipe', 'quantity' => 1];
        }
        if ($this->yes($answers, 'sofa')) {
            $items[] = ['slug' => 'sofa-shampoo', 'quantity' => 1];
        }
        if ($this->yes($answers, 'beds')) {
            $items[] = ['slug' => 'bed-making-with-available-linen', 'quantity' => $rooms];
        }

        $carpet = $this->number($answers, 'carpet_sqft', 0);
        if ($carpet > 0) {
            $items[] = ['slug' => 'carpet-shampoo', 'quantity' => $carpet];
        }

        return $this->withFrequency($answers, $items, [
            'Room count is taken from the BHK size, with the kitchen estimated separately.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function officeCleaning(array $answers): array
    {
        $area = max(100, $this->number($answers, 'area_sqft', 500));
        $washrooms = max(1, $this->number($answers, 'washrooms', 1));
        $seats = max(1, $this->number($answers, 'seats', 8));
        $items = [
            ['slug' => 'floor-sweep-and-wet-mop', 'quantity' => $area],
            ['slug' => 'workstation-and-cabin-dusting', 'quantity' => 1],
            ['slug' => 'washroom-clean', 'quantity' => $washrooms],
            ['slug' => 'reception-and-common-area-tidy', 'quantity' => 1],
            ['slug' => 'indoor-bin-emptying', 'quantity' => 1],
        ];

        if ($this->yes($answers, 'pantry')) {
            $items[] = ['slug' => 'pantry-slab-sink-and-exteriors', 'quantity' => 1];
        }
        if ($this->yes($answers, 'glass')) {
            $glass = $this->number($answers, 'glass_sqft', 0);
            $items[] = ['slug' => 'glass-partition-and-cabin-door-wipe', 'quantity' => $glass > 0 ? $glass : $seats * 4];
        }
        if ($this->string($answers, 'timing') === 'after_hours') {
            $items[] = ['slug' => 'after-hours-visit-buffer', 'quantity' => 1];
        }
        if ($this->yes($answers, 'fridge')) {
            $items[] = ['slug' => 'fridge-interior', 'quantity' => 1];
        }
        if ($this->yes($answers, 'balcony')) {
            $items[] = ['slug' => 'balcony-wash', 'quantity' => 1];
        }
        if ($this->yes($answers, 'carpet')) {
            $items[] = ['slug' => 'carpet-vacuum', 'quantity' => $area];
        }
        if ($this->yes($answers, 'shampoo')) {
            $items[] = ['slug' => 'chair-or-carpet-shampoo', 'quantity' => $area];
        }
        if ($this->yes($answers, 'post_renovation')) {
            $items[] = ['slug' => 'post-renovation-dust-reset', 'quantity' => $area];
        }

        return $this->withFrequency($answers, $items, [
            'Workstation dusting is estimated as one visit covering the seats you listed.',
            $this->yes($answers, 'glass') && $this->number($answers, 'glass_sqft', 0) <= 0
                ? 'Glass area was estimated from the number of seats because an exact glass size was not given.'
                : 'Glass area uses the size you entered.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function carCleaning(array $answers): array
    {
        $type = $this->string($answers, 'vehicle_type', 'hatchback');
        $count = max(1, $this->number($answers, 'vehicle_count', 1));
        $wash = $this->string($answers, 'wash_type', 'both');
        $suffix = in_array($type, ['sedan', 'suv'], true) ? $type : 'hatchback';
        $items = [];

        if ($wash !== 'interior') {
            $items[] = ['slug' => 'exterior-wash-and-dry-'.$suffix, 'quantity' => $count];
            $items[] = ['slug' => 'glass-mirrors-and-number-plate', 'quantity' => $count];
            $items[] = ['slug' => 'wheels-and-tyre-walls', 'quantity' => $count];
        }
        if ($wash !== 'exterior') {
            $items[] = ['slug' => 'interior-vacuum-and-wipe-'.$suffix, 'quantity' => $count];
        }
        if ($this->yes($answers, 'pets')) {
            $items[] = ['slug' => 'pet-hair-interior-extra', 'quantity' => $count];
        }
        if ($this->yes($answers, 'mud')) {
            $items[] = ['slug' => 'mud-or-stain-extra', 'quantity' => $count];
        }
        if ($this->yes($answers, 'seat_shampoo')) {
            $items[] = ['slug' => 'seat-shampoo', 'quantity' => $count];
        }
        if ($this->yes($answers, 'engine')) {
            $items[] = ['slug' => 'engine-bay-wipe-if-agreed', 'quantity' => $count];
        }

        return $this->withFrequency($answers, $items, [
            'Each vehicle is estimated on its own. Water and power at the parking spot are assumed to be available.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function maidService(array $answers): array
    {
        $rooms = $this->roomsFromBhk($answers);
        $bathrooms = max(0, $this->number($answers, 'bathrooms', 1));
        $visitsPerDay = max(1, min(2, $this->number($answers, 'visits_per_day', 1)));
        $days = max(1, min(6, $this->number($answers, 'days_per_week', 6)));
        $duties = $this->list($answers, 'duties');
        $items = [];

        if ($this->hasDuty($duties, 'sweep')) {
            $items[] = ['slug' => 'sweeping-agreed-rooms', 'quantity' => $rooms * $visitsPerDay];
        }
        if ($this->hasDuty($duties, 'mop')) {
            $items[] = ['slug' => 'wet-mopping-agreed-rooms', 'quantity' => $rooms * $visitsPerDay];
        }
        if ($this->hasDuty($duties, 'utensils')) {
            $loads = max(1, $this->number($answers, 'meals_per_day', 2));
            $items[] = ['slug' => 'utensil-wash-and-kitchen-tidy', 'quantity' => $loads * $visitsPerDay];
        }
        if ($this->hasDuty($duties, 'dust')) {
            $items[] = ['slug' => 'dusting-reachable-surfaces', 'quantity' => $rooms];
        }
        if ($this->hasDuty($duties, 'bathroom') && $bathrooms > 0) {
            $items[] = ['slug' => 'bathroom-wipe', 'quantity' => $bathrooms];
        }
        if ($this->hasDuty($duties, 'beds')) {
            $items[] = ['slug' => 'bed-making', 'quantity' => $rooms];
        }
        if ($this->hasDuty($duties, 'laundry')) {
            $items[] = ['slug' => 'laundry-wash-dry-and-fold', 'quantity' => 1];
        }
        if ($this->hasDuty($duties, 'fold')) {
            $items[] = ['slug' => 'clothes-folding-only', 'quantity' => 1];
        }
        if ($this->hasDuty($duties, 'cooking')) {
            $people = max(1, $this->number($answers, 'family_size', 2));
            $slug = $this->string($answers, 'cooking_type') === 'non_veg' ? 'simple-cooking-non-veg' : 'simple-cooking-veg';
            $items[] = ['slug' => $slug, 'quantity' => $people];
        }
        if ($this->hasDuty($duties, 'balcony')) {
            $items[] = ['slug' => 'balcony-wash-weekly', 'quantity' => max(1, $this->number($answers, 'balconies', 1))];
        }

        $visits = $days * 4.33;

        return [
            'items' => $items,
            'assumptions' => [
                'Maid visits are estimated for '.$days.' days a week, with Sunday off.',
                'A gender preference is noted for staffing and does not change the estimate.',
            ],
            'billing' => 'monthly',
            'visits_per_month' => $visits,
        ];
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function fullTimeMaid(array $answers): array
    {
        $cover = $this->string($answers, 'cover_type', 'live_out_12');
        $items = [];
        $assumptions = [
            'Full-time cover is estimated for 26 working days a month, with Sunday off.',
        ];

        if ($cover === '24h') {
            $shifts = (int) $this->number($answers, 'shift_count', 2);
            $items[] = ['slug' => '24-hour-cover-shift-a', 'quantity' => $shifts >= 3 ? 8 : 12];
            $items[] = ['slug' => '24-hour-cover-shift-b', 'quantity' => $shifts >= 3 ? 8 : 12];
            if ($shifts >= 3) {
                $items[] = ['slug' => '24-hour-cover-shift-c-if-used', 'quantity' => 8];
            }
            $assumptions[] = '24-hour cover uses '.$shifts.' staff in shifts. One person is not booked for 24 hours.';
        } elseif ($cover === 'live_in') {
            $items[] = ['slug' => 'live-in-weekday-cover-excluding-sleep-rest', 'quantity' => 12];
            $assumptions[] = 'Live-in cover is estimated as 12 hours of weekday duty, excluding sleep and rest.';
        } else {
            $items[] = ['slug' => 'live-out-12-hour-day-cover', 'quantity' => 12];
        }

        if ($this->yes($answers, 'cooking')) {
            $items[] = ['slug' => 'cooking-duty-block', 'quantity' => max(1, $this->number($answers, 'cooking_hours', 2))];
        }
        if ($this->yes($answers, 'child_elder')) {
            $items[] = ['slug' => 'child-or-elder-support-non-medical', 'quantity' => max(1, $this->number($answers, 'care_hours', 2))];
        }
        if ($this->yes($answers, 'sunday_replacement')) {
            $items[] = ['slug' => 'sunday-weekly-off-replacement', 'quantity' => $cover === '24h' ? 24 : 12];
            $assumptions[] = 'Sunday replacement is included because weekly off still needs cover.';
        }

        return [
            'items' => $items,
            'assumptions' => $assumptions,
            'billing' => 'monthly',
            'visits_per_month' => 26,
        ];
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function houseShifting(array $answers): array
    {
        $bhk = $this->string($answers, 'bhk', '2');
        $rooms = $this->roomsFromBhk($answers);
        $hours = match ($bhk) {
            '1' => 2,
            '3' => 4,
            '4' => 5,
            default => 3,
        };
        $fromCity = strtolower($this->string($answers, 'from_city', 'chandigarh'));
        $toCity = strtolower($this->string($answers, 'to_city', 'chandigarh'));
        $travelHours = $fromCity === $toCity ? 1 : 2;
        $items = [
            ['slug' => 'loading', 'quantity' => $hours],
            ['slug' => 'unloading-and-room-placement', 'quantity' => $hours],
            ['slug' => 'local-transport-labour-during-travel', 'quantity' => $travelHours],
        ];

        if ($this->yes($answers, 'packing')) {
            $items[] = ['slug' => 'packing-household-goods', 'quantity' => $rooms];
            $items[] = ['slug' => 'furniture-wrapping', 'quantity' => 1];
            if ($this->string($answers, 'materials_by', 'sevrion') !== 'customer') {
                $kit = match ($bhk) {
                    '1' => 'packing-materials-kit-1bhk',
                    '2' => 'packing-materials-kit-2bhk',
                    default => 'packing-materials-kit-3bhk',
                };
                $items[] = ['slug' => $kit, 'quantity' => 1];
            }
        }

        $fromFloors = $this->yes($answers, 'from_lift') ? 0 : max(0, $this->number($answers, 'from_floor', 0));
        $toFloors = $this->yes($answers, 'to_lift') ? 0 : max(0, $this->number($answers, 'to_floor', 0));
        if ($fromFloors + $toFloors > 0) {
            $items[] = ['slug' => 'stair-carry-no-lift-per-floor', 'quantity' => $fromFloors + $toFloors];
        }
        if ($this->yes($answers, 'large_appliances')) {
            $items[] = ['slug' => 'large-appliance-handling', 'quantity' => 1];
        }
        if ($this->yes($answers, 'dismantle')) {
            $items[] = ['slug' => 'dismantle-and-reassemble-bed-or-table', 'quantity' => 1];
        }

        return [
            'items' => $items,
            'assumptions' => [
                'Porter and vehicle hire are included in the agreed shifting total and are not shown as a separate line.',
                'Loading and unloading hours are estimated from the home size.',
                $fromCity === $toCity
                    ? 'Same-city travel labour is estimated as 1 hour.'
                    : 'Travel between cities is estimated as 2 hours of labour.',
            ],
            'billing' => 'one_time',
            'visits_per_month' => 1,
        ];
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function catering(array $answers): array
    {
        $guests = max(10, $this->number($answers, 'guests', 20));
        $items = [
            ['slug' => 'veg-plate-dal-makhani-paneer-mix-veg-raita-salad-chapati-water', 'quantity' => $guests],
        ];

        if ($this->yes($answers, 'cutlery')) {
            $items[] = ['slug' => 'cutlery-included-with-plate', 'quantity' => $guests];
        }

        if ($this->string($answers, 'serving', 'serving') === 'delivery') {
            $items[] = ['slug' => 'delivery-only-no-serving', 'quantity' => 1];
        } else {
            $hours = $this->number($answers, 'serving_hours', 0);
            if ($hours <= 0) {
                $hours = max(2, (int) ceil($guests / 25));
            }
            $items[] = ['slug' => 'on-site-serving-staff', 'quantity' => $hours];
            $items[] = ['slug' => 'basic-serving-setup', 'quantity' => 1];
        }

        if ($this->yes($answers, 'live_counter')) {
            $items[] = ['slug' => 'live-counter-if-agreed', 'quantity' => max(1, $this->number($answers, 'live_counter_hours', 2))];
        }

        return [
            'items' => $items,
            'assumptions' => [
                'The veg plate is cooked by the partner kitchen and includes dal makhani, paneer, mix veg, raita, salad, chapati and water.',
                'Cutlery is added only if you ask for it.',
            ],
            'billing' => 'one_time',
            'visits_per_month' => 1,
        ];
    }

    /**
     * @param  list<array{slug: string, quantity: float|int}>  $items
     * @param  list<string>  $assumptions
     * @return array{items: list<array{slug: string, quantity: float}>, assumptions: list<string>, billing: string, visits_per_month: float}
     */
    private function withFrequency(array $answers, array $items, array $assumptions): array
    {
        $recurring = $this->string($answers, 'frequency_type') === 'recurring';
        $perWeek = max(1, min(6, $this->number($answers, 'visits_per_week', 1)));

        return [
            'items' => $items,
            'assumptions' => $recurring
                ? array_merge($assumptions, ['Monthly estimate uses '.$perWeek.' visits a week, with Sunday off.'])
                : $assumptions,
            'billing' => $recurring ? 'monthly' : 'one_time',
            'visits_per_month' => $recurring ? $perWeek * 4.33 : 1,
        ];
    }

    /**
     * @param  array<string, mixed>  $answers
     */
    private function roomsFromBhk(array $answers): float
    {
        if ($this->number($answers, 'rooms', 0) > 0) {
            return $this->number($answers, 'rooms', 0);
        }

        return match ($this->string($answers, 'bhk', '2')) {
            '1' => 2,
            '3' => 4,
            '4' => 5,
            default => 3,
        };
    }

    /**
     * @param  array<string, mixed>  $answers
     */
    private function number(array $answers, string $key, float $default = 0): float
    {
        if (! array_key_exists($key, $answers) || $answers[$key] === '' || $answers[$key] === null) {
            return $default;
        }

        return (float) $answers[$key];
    }

    /**
     * @param  array<string, mixed>  $answers
     */
    private function string(array $answers, string $key, string $default = ''): string
    {
        $value = $answers[$key] ?? $default;

        return is_array($value) ? $default : trim((string) $value);
    }

    /**
     * @param  array<string, mixed>  $answers
     */
    private function yes(array $answers, string $key): bool
    {
        $value = $answers[$key] ?? false;

        return $value === true || $value === 1 || $value === '1' || $value === 'yes';
    }

    /**
     * @param  array<string, mixed>  $answers
     * @return list<string>
     */
    private function list(array $answers, string $key): array
    {
        $value = $answers[$key] ?? [];

        if (is_string($value)) {
            $value = array_filter(array_map('trim', explode(',', $value)));
        }

        return is_array($value) ? array_values(array_map('strval', $value)) : [];
    }

    /**
     * @param  list<string>  $duties
     */
    private function hasDuty(array $duties, string $duty): bool
    {
        if ($duties === []) {
            return in_array($duty, ['sweep', 'mop', 'utensils', 'dust'], true);
        }

        return in_array($duty, $duties, true);
    }
}
