<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerTop;

class CustomerTopController extends ServerMasterController
{
    protected string $modelClass = CustomerTop::class;

    protected array $fields = ['gmt_term_id', 'gmt_term_days', 'gmt_description'];

    protected array $searchable = ['gmt_term_id', 'gmt_description'];

    protected array $sortable = ['gmt_term_id', 'gmt_term_days', 'gmt_description', 'created_at'];

    protected array $uniqueKey = ['gmt_term_id'];

    protected array $rules = [
        'gmt_term_id' => ['required', 'string', 'max:5'],
        'gmt_term_days' => ['nullable', 'integer', 'min:0'],
        'gmt_description' => ['nullable', 'string', 'max:30'],
    ];
}
