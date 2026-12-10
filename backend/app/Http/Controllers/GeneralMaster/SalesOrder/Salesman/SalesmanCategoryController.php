<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Salesman;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Salesman\SalesmanCategory;

class SalesmanCategoryController extends ServerMasterController
{
    protected string $modelClass = SalesmanCategory::class;

    protected array $fields = ['sc_code', 'sc_desc'];

    protected array $searchable = ['sc_code', 'sc_desc'];

    protected array $sortable = ['sc_code', 'sc_desc', 'created_at'];

    protected array $uniqueKey = ['sc_code'];

    protected array $rules = [
        'sc_code' => ['required', 'string', 'max:5'],
        'sc_desc' => ['nullable', 'string', 'max:30'],
    ];
}
