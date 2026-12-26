<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;

class LeadAdminController extends Controller
{
    public function index(): JsonResponse
    {
        $leads = Lead::query()
            ->with(['service:id,name,slug', 'estimate'])
            ->latest()
            ->limit(100)
            ->get()
            ->map(fn (Lead $lead) => [
                'id' => $lead->id,
                'status' => $lead->status,
                'name' => $lead->name,
                'email' => $lead->email,
                'mobile' => $lead->mobile,
                'area' => $lead->area,
                'service' => $lead->service,
                'created_at' => $lead->created_at,
                'estimate' => $lead->estimate,
            ]);

        return response()->json(['leads' => $leads]);
    }

    public function show(Lead $lead): JsonResponse
    {
        $lead->load(['service:id,name,slug', 'estimate', 'photos']);

        return response()->json(['lead' => $lead]);
    }
}
