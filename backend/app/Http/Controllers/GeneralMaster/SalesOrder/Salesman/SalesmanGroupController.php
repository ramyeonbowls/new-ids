<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Salesman;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Salesman\SalesmanGroup;

class SalesmanGroupController extends ServerMasterController
{
    protected string $modelClass = SalesmanGroup::class;

    protected array $fields = ['sg_code', 'sg_desc'];

    protected array $searchable = ['sg_code', 'sg_desc'];

    protected array $sortable = ['sg_code', 'sg_desc', 'created_at'];

    protected array $uniqueKey = ['sg_code'];

    protected array $rules = [
        'sg_code' => ['required', 'string', 'max:5'],
        'sg_desc' => ['nullable', 'string', 'max:30'],
    ];
}
