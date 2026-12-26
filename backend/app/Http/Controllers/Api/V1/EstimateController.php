<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Services\EstimateBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EstimateController extends Controller
{
    public function preview(Request $request, EstimateBuilder $builder): JsonResponse
    {
        $data = $request->validate([
            'service' => ['required', 'string'],
            'answers' => ['required', 'array'],
        ]);

        $service = Service::query()
            ->where('slug', $data['service'])
            ->where('is_active', true)
            ->firstOrFail();

        $estimate = $builder->build($service, $data['answers']);
        unset($estimate['_store']);

        return response()->json(['estimate' => $estimate]);
    }
}
