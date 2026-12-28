<?php

namespace App\Http\Middleware;

use App\Services\ActivityLogger;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuditMutationMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (! $request->is('api/*') || ! in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            return $response;
        }

        $path = preg_replace('#^api/#', '', $request->path());
        $segments = array_values(array_filter(explode('/', $path)));
        $module = $segments[0] ?? 'API';
        $recordId = null;
        if (in_array($request->method(), ['PUT', 'PATCH', 'DELETE'], true)) {
            $recordId = $segments[count($segments) - 1] ?? null;
        }

        $action = match ($request->method()) {
            'POST' => str_contains($path, '/import') ? 'import' : (str_ends_with($path, '/export') ? 'export' : 'create'),
            'PUT', 'PATCH' => 'update',
            'DELETE' => 'delete',
            default => 'mutation',
        };

        if ($module === 'login') {
            $action = $response->getStatusCode() < 400 ? 'login' : 'login_failed';
            $module = 'Authentication';
        } elseif ($module === 'logout') {
            $action = 'logout';
            $module = 'Authentication';
        }

        $payload = $request->except(['password', 'password_confirmation', 'token', 'access_token', 'refresh_token', 'bsc_executing_password']);
        // Imports nest the same secret one level down.
        foreach ($payload['rows'] ?? [] as $index => $row) {
            unset($payload['rows'][$index]['bsc_executing_password']);
        }

        app(ActivityLogger::class)->log(
            $request,
            $response->getStatusCode() >= 400 ? $action.'_failed' : $action,
            $module,
            $recordId,
            ['payload' => $payload, 'status_code' => $response->getStatusCode()],
        );

        return $response;
    }
}
