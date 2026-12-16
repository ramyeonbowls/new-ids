<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Salesman;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Salesman\SalesmanOperationType;

class SalesmanOperationTypeController extends ServerMasterController
{
    protected string $modelClass = SalesmanOperationType::class;

    protected array $fields = ['sopt_code', 'sopt_desc'];

    protected array $searchable = ['sopt_code', 'sopt_desc'];

    protected array $sortable = ['sopt_code', 'sopt_desc', 'created_at'];

    protected array $uniqueKey = ['sopt_code'];

    protected array $rules = [
        'sopt_code' => ['required', 'string', 'max:5'],
        'sopt_desc' => ['nullable', 'string', 'max:30'],
    ];
}
