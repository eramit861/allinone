<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;

class PublicCatalogueController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->with(['services' => function ($query) {
                $query->where('is_active', true)->orderBy('sort_order');
            }])
            ->get()
            ->map(fn (Category $category) => [
                'name' => $category->name,
                'slug' => $category->slug,
                'services' => $category->services->map(fn ($service) => [
                    'name' => $service->name,
                    'slug' => $service->slug,
                ]),
            ]);

        return response()->json([
            'categories' => $categories,
            'quote_note' => 'Request a quote. Public pages do not display rates.',
        ]);
    }
}
