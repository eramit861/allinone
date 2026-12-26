<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserAdminController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->whereIn('role', [User::ROLE_ADMIN, User::ROLE_SUPERVISOR, User::ROLE_STAFF])
            ->orderBy('role')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'mobile', 'role', 'is_active']);

        return response()->json(['users' => $users]);
    }

    public function store(Request $request, AuditLogger $audit): JsonResponse
    {
        $actor = $request->user();
        $allowedRoles = $actor->isAdmin()
            ? [User::ROLE_SUPERVISOR, User::ROLE_STAFF]
            : [User::ROLE_STAFF];

        if (! in_array($request->input('role'), $allowedRoles, true)) {
            return response()->json(['message' => 'You cannot create that role.'], 403);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'mobile' => ['nullable', 'regex:/^[6-9]\d{9}$/', 'unique:users,mobile'],
            'role' => ['required', Rule::in($allowedRoles)],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::query()->create([
            ...$data,
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $audit->record($request, 'users.create', $user, null, $user->only(['id', 'name', 'email', 'role']));

        return response()->json([
            'user' => $user->only(['id', 'name', 'email', 'mobile', 'role', 'is_active']),
        ], 201);
    }
}
