<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\BatchSource;

class BatchSourceController extends ServerMasterController
{
    protected string $modelClass = BatchSource::class;

    protected array $fields = ['bsc_batch_source', 'bsc_batch_source_description', 'bsc_password_required_flag', 'bsc_closed_period_flag', 'bsc_future_period', 'bsc_allow_interface', 'bsc_allow_void'];

    protected array $searchable = ['bsc_batch_source', 'bsc_batch_source_description'];

    protected array $sortable = ['bsc_batch_source', 'bsc_batch_source_description', 'created_at'];

    protected array $uniqueKey = ['bsc_batch_source'];

    protected array $rules = [
        'bsc_batch_source' => ['required', 'string', 'max:3'],
        'bsc_batch_source_description' => ['required', 'string', 'max:150'],
        'bsc_password_required_flag' => ['nullable', 'string', 'in:Y,N'],
        'bsc_closed_period_flag' => ['nullable', 'string', 'in:Y,N'],
        'bsc_future_period' => ['nullable', 'string', 'in:Y,N'],
        'bsc_allow_interface' => ['nullable', 'string', 'in:Y,N'],
        'bsc_allow_void' => ['nullable', 'string', 'in:Y,N'],
        'bsc_executing_password' => ['nullable', 'string', 'max:8'],
    ];
}
