<?php

namespace App\Services;

use App\Models\HourlyRate;
use App\Models\PricingSetting;
use App\Models\Task;

class PricingService
{
    /**
     * @return array{
     *     labour_paise: int,
     *     materials_paise: int,
     *     travel_paise: int,
     *     cost_paise: int,
     *     margin_paise: int,
     *     taxable_paise: int,
     *     cgst_paise: int,
     *     utgst_paise: int,
     *     sgst_paise: int,
     *     gst_paise: int,
     *     total_paise: int,
     *     tax_split: string
     * }
     */
    public function priceTask(
        Task $task,
        float $quantity = 1,
        bool $includeMaterials = true,
        int $travelPaise = 0,
        string $area = 'Chandigarh',
    ): array {
        return $this->priceMinutes(
            $task,
            (float) $task->typical_minutes * $quantity,
            $quantity,
            $includeMaterials,
            $travelPaise,
            $area,
        );
    }

    public function priceMinutes(
        Task $task,
        float $minutes,
        float $quantity = 1,
        bool $includeMaterials = true,
        int $travelPaise = 0,
        string $area = 'Chandigarh',
    ): array {
        $settings = PricingSetting::current();
        $rate = HourlyRate::query()->where('key', $task->service->hourly_rate_key)->firstOrFail();

        $staff = max(0, (int) $task->staff_required);
        $labour = (int) round(($minutes * $staff * $rate->rate_paise) / 60);
        $materials = $includeMaterials ? (int) round($task->material_cost_paise * $quantity) : 0;
        $travel = max(0, $travelPaise);
        $cost = $labour + $materials + $travel;
        $margin = (int) round($cost * ($settings->margin_percent / 100));
        $taxable = $cost + $margin;

        $split = $this->taxSplit($area, $settings);
        $cgst = (int) round($taxable * ($split['cgst'] / 100));
        $second = (int) round($taxable * ($split['second'] / 100));
        $gst = $cgst + $second;

        return [
            'labour_paise' => $labour,
            'materials_paise' => $materials,
            'travel_paise' => $travel,
            'cost_paise' => $cost,
            'margin_paise' => $margin,
            'taxable_paise' => $taxable,
            'cgst_paise' => $cgst,
            'utgst_paise' => $split['kind'] === 'utgst' ? $second : 0,
            'sgst_paise' => $split['kind'] === 'sgst' ? $second : 0,
            'gst_paise' => $gst,
            'total_paise' => $taxable + $gst,
            'tax_split' => $split['kind'] === 'utgst' ? 'CGST+UTGST' : 'CGST+SGST',
        ];
    }

    /**
     * @return array{kind: string, cgst: float, second: float}
     */
    public function taxSplit(string $area, ?PricingSetting $settings = null): array
    {
        $settings ??= PricingSetting::current();
        $normalized = strtolower(trim($area));

        if ($normalized === 'chandigarh') {
            return [
                'kind' => 'utgst',
                'cgst' => $settings->cgst_percent,
                'second' => $settings->utgst_percent,
            ];
        }

        return [
            'kind' => 'sgst',
            'cgst' => $settings->cgst_percent,
            'second' => $settings->sgst_percent,
        ];
    }
}
