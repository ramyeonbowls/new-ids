<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel5;

class CustomerTypeLevel5Controller extends ServerMasterController
{
    protected string $modelClass = CustomerTypeLevel5::class;

    protected array $fields = ['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4', 'ct5_cust_type_5', 'ct5_cust_desc', 'ct5_cust_short', 'ct5_onebill_flag'];

    protected array $searchable = ['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4', 'ct5_cust_type_5', 'ct5_cust_desc'];

    protected array $sortable = ['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4', 'ct5_cust_type_5', 'ct5_cust_desc', 'created_at'];

    protected array $uniqueKey = ['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4', 'ct5_cust_type_5'];

    protected array $rules = [
        'ct5_cust_type_1' => ['required', 'string', 'max:30'],
        'ct5_cust_type_2' => ['required', 'string', 'max:30'],
        'ct5_cust_type_3' => ['required', 'string', 'max:30'],
        'ct5_cust_type_4' => ['required', 'string', 'max:30'],
        'ct5_cust_type_5' => ['required', 'string', 'max:30'],
        'ct5_cust_desc' => ['nullable', 'string', 'max:40'],
        'ct5_cust_short' => ['nullable', 'string', 'max:30'],
        'ct5_onebill_flag' => ['nullable', 'string', 'size:1'],
    ];
}
