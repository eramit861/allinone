<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\SocietySearchService;
use App\Support\ServiceCities;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SocietyController extends Controller
{
    public function index(Request $request, SocietySearchService $search): JsonResponse
    {
        $data = $request->validate([
            'city' => ['nullable', 'string', ServiceCities::rule()],
            'q' => ['nullable', 'string', 'max:80'],
            'service' => ['nullable', 'string', 'max:60'],
        ]);

        return response()->json([
            'societies' => $search->search(
                $data['city'] ?? null,
                $data['q'] ?? '',
                $data['service'] ?? null,
            ),
        ]);
    }
}
