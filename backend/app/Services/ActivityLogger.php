<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ActivityLogger
{
    public function log(Request $request, string $action, string $module, ?string $recordId = null, array $changes = []): void
    {
        app(ServerLogger::class)->activity($request, $action, $module, $recordId, $changes);

        try {
            DB::table('activity_logs')->insert([
                'id' => (string) Str::uuid(),
                'user_id' => $request->user()?->id,
                'action' => $action,
                'module' => $module,
                'record_id' => $recordId,
                'endpoint' => $request->path(),
                'method' => $request->method(),
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 1000),
                'changes' => $changes === [] ? null : json_encode($changes, JSON_UNESCAPED_SLASHES),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            app(ServerLogger::class)->applicationError(
                $request,
                $exception,
                (string) Str::uuid(),
            );
        }
    }
}
