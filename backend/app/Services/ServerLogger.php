<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Throwable;

class ServerLogger
{
    public function activity(Request $request, string $action, string $module, ?string $recordId = null, array $changes = []): void
    {
        $this->write($request, 'activity', [
            'level' => 'info',
            'timestamp' => now()->toIso8601String(),
            'process' => $this->processName($request),
            'action' => $action,
            'module' => $module,
            'record_id' => $recordId,
            'user_id' => $request->user()?->id,
            'method' => $request->method(),
            'endpoint' => $request->path(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'changes' => $changes,
        ]);
    }

    public function databaseError(Request $request, Throwable $exception, string $traceId): void
    {
        $this->write($request, 'error', [
            'level' => 'error',
            'timestamp' => now()->toIso8601String(),
            'process' => $this->processName($request),
            'trace_id' => $traceId,
            'type' => 'database',
            'exception' => $exception::class,
            'message' => $exception->getMessage(),
            'sqlstate' => $this->sqlState($exception),
            'method' => $request->method(),
            'endpoint' => $request->path(),
            'ip_address' => $request->ip(),
            'user_id' => $request->user()?->id,
            'user_agent' => $request->userAgent(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine(),
        ]);
    }

    public function applicationError(Request $request, Throwable $exception, string $traceId): void
    {
        $this->write($request, 'error', [
            'level' => 'error',
            'timestamp' => now()->toIso8601String(),
            'process' => $this->processName($request),
            'trace_id' => $traceId,
            'type' => 'application',
            'exception' => $exception::class,
            'message' => $exception->getMessage(),
            'method' => $request->method(),
            'endpoint' => $request->path(),
            'ip_address' => $request->ip(),
            'user_id' => $request->user()?->id,
            'user_agent' => $request->userAgent(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine(),
        ]);
    }

    public function validation(Request $request, array $errors): void
    {
        $this->write($request, 'validation', [
            'level' => 'warning',
            'timestamp' => now()->toIso8601String(),
            'process' => $this->processName($request),
            'method' => $request->method(),
            'endpoint' => $request->path(),
            'ip_address' => $request->ip(),
            'user_id' => $request->user()?->id,
            'errors' => $errors,
        ]);
    }

    private function write(Request $request, string $type, array $payload): void
    {
        $month = now()->format('Y-m');
        $process = $this->processName($request);
        $directory = storage_path("logs/{$month}/processes/{$process}");

        File::ensureDirectoryExists($directory);
        file_put_contents(
            "{$directory}/{$type}.log",
            json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE).PHP_EOL,
            FILE_APPEND | LOCK_EX,
        );
    }

    private function processName(Request $request): string
    {
        $route = $request->route();
        $actionName = $route?->getActionName();

        if (is_string($actionName) && str_contains($actionName, '@')) {
            $controllerAction = explode('@', $actionName, 2)[0];
            $controllerName = class_basename($controllerAction);

            if ($controllerName !== '' && $controllerName !== 'Closure') {
                return Str::slug(Str::replaceEnd('Controller', '', $controllerName));
            }
        }

        $path = preg_replace('#^api/#', '', $request->path());
        $segments = array_values(array_filter(explode('/', $path)));

        return Str::slug($segments[0] ?? 'unknown-request');
    }

    private function sqlState(Throwable $exception): ?string
    {
        if (method_exists($exception, 'getCode')) {
            $code = (string) $exception->getCode();
            if (preg_match('/^\d{5}$/', $code)) {
                return $code;
            }
        }

        $previous = $exception->getPrevious();
        if ($previous && method_exists($previous, 'getCode')) {
            $code = (string) $previous->getCode();
            if (preg_match('/^\d{5}$/', $code)) {
                return $code;
            }
        }

        return null;
    }
}
