<?php

use App\Http\Middleware\AuditMutationMiddleware;
use App\Services\ServerLogger;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(AuditMutationMiddleware::class);
        $middleware->redirectGuestsTo(
            fn (Request $request) => $request->is('api/*') ? null : route('login'),
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->render(function (QueryException $exception, Request $request) {
            $traceId = (string) Str::uuid();
            app(ServerLogger::class)->databaseError($request, $exception, $traceId);

            $sqlState = (string) ($exception->errorInfo[0] ?? $exception->getCode());
            $message = $exception->getMessage();

            if ($sqlState === '23505') {
                return response()->json([
                    'message' => 'Data already exists. Please use a unique value.',
                    'error_type' => 'duplicate',
                    'trace_id' => $traceId,
                ], 409);
            }

            if ($sqlState === '23503') {
                return response()->json([
                    'message' => 'This record is used by another data. Remove or change the related data first.',
                    'error_type' => 'constraint',
                    'trace_id' => $traceId,
                ], 409);
            }

            if ($sqlState === '23502') {
                return response()->json([
                    'message' => 'Required data is missing. Please complete the form.',
                    'error_type' => 'validation',
                    'trace_id' => $traceId,
                ], 422);
            }

            if ($sqlState === '23514') {
                return response()->json([
                    'message' => 'The submitted value does not meet the database rule.',
                    'error_type' => 'constraint',
                    'trace_id' => $traceId,
                ], 422);
            }

            return response()->json([
                'message' => 'A database error occurred. Please try again or contact the administrator.',
                'error_type' => 'database',
                'trace_id' => $traceId,
            ], 500);
        });

        $exceptions->render(function (ValidationException $exception, Request $request) {
            app(ServerLogger::class)->validation($request, $exception->errors());

            return null;
        });

        $exceptions->render(function (Throwable $exception, Request $request) {
            if (! $request->is('api/*') && ! $request->expectsJson()) {
                return null;
            }
            if ($exception instanceof QueryException) {
                return null;
            }
            if ($exception instanceof ValidationException) {
                return null;
            }

            $traceId = (string) Str::uuid();
            app(ServerLogger::class)->applicationError($request, $exception, $traceId);

            $status = method_exists($exception, 'getStatusCode')
                ? (int) $exception->getStatusCode()
                : 500;
            $status = $status >= 400 && $status < 600 ? $status : 500;

            return response()->json([
                'message' => $status >= 500
                    ? 'An unexpected error occurred. Please try again.'
                    : ($exception->getMessage() ?: 'The request could not be completed.'),
                'error_type' => 'application',
                'trace_id' => $traceId,
            ], $status);
        });
    })->create();
