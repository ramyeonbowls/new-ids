<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

abstract class BaseService
{
    /**
     * Execute queries within a database transaction
     */
    protected function transaction(callable $callback): mixed
    {
        return DB::transaction($callback);
    }
}
