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
            ->with(['service:id,name,slug', 'estimate', 'society:id,name,city,sector_or_area,status'])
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
                'society' => $lead->society,
                'address_kind' => $lead->address_kind,
                'tower' => $lead->tower,
                'flat_number' => $lead->flat_number,
                'floor' => $lead->floor,
                'unlisted_sector' => $lead->unlisted_sector,
                'service' => $lead->service,
                'created_at' => $lead->created_at,
                'estimate' => $lead->estimate,
            ]);

        return response()->json(['leads' => $leads]);
    }

    public function show(Lead $lead): JsonResponse
    {
        $lead->load(['service:id,name,slug', 'estimate', 'photos', 'society', 'fromSociety', 'toSociety']);

        return response()->json(['lead' => $lead]);
    }
}
