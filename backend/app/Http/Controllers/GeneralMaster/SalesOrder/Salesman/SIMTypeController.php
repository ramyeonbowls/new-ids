<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Salesman;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Salesman\SIMType;

class SIMTypeController extends ServerMasterController
{
    protected string $modelClass = SIMType::class;

    protected array $fields = ['sim_type', 'sim_desc'];

    protected array $searchable = ['sim_type', 'sim_desc'];

    protected array $sortable = ['sim_type', 'sim_desc', 'created_at'];

    protected array $uniqueKey = ['sim_type'];

    protected array $rules = [
        'sim_type' => ['required', 'string', 'max:10'],
        'sim_desc' => ['nullable', 'string', 'max:100'],
    ];
}
