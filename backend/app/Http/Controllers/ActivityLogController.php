<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ActivityLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'action' => ['nullable', 'string', 'max:30'],
        ]);

        $query = DB::table('activity_logs')
            ->leftJoin('users', 'users.id', '=', 'activity_logs.user_id')
            ->select(
                'activity_logs.*',
                'users.name as user_name',
                'users.email as user_email',
            );

        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('activity_logs.module', 'ilike', "%{$search}%")
                    ->orWhere('activity_logs.action', 'ilike', "%{$search}%")
                    ->orWhere('activity_logs.record_id', 'ilike', "%{$search}%")
                    ->orWhere('users.name', 'ilike', "%{$search}%")
                    ->orWhere('users.email', 'ilike', "%{$search}%");
            });
        }
        if ($action = $validated['action'] ?? null) {
            $query->where('activity_logs.action', $action);
        }

        return response()->json($query->orderByDesc('activity_logs.created_at')->paginate((int) ($validated['per_page'] ?? 20), ['*'], 'page', (int) ($validated['page'] ?? 1)));
    }
}
