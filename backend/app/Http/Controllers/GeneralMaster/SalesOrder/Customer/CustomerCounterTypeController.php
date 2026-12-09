<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerCounterType;

class CustomerCounterTypeController extends ServerMasterController
{
    protected string $modelClass = CustomerCounterType::class;

    protected array $fields = ['cct_cust_counter_type', 'cct_cust_counter_type_desc', 'cct_cust_counter_type_short', 'cct_def_price_code', 'cct_def_disc_code'];

    protected array $searchable = ['cct_cust_counter_type', 'cct_cust_counter_type_desc', 'cct_cust_counter_type_short'];

    protected array $sortable = ['cct_cust_counter_type', 'cct_cust_counter_type_desc', 'cct_cust_counter_type_short', 'created_at'];

    protected array $uniqueKey = ['cct_cust_counter_type'];

    protected array $rules = [
        'cct_cust_counter_type' => ['required', 'string', 'max:10'],
        'cct_cust_counter_type_desc' => ['nullable', 'string', 'max:40'],
        'cct_cust_counter_type_short' => ['nullable', 'string', 'max:30'],
        'cct_def_price_code' => ['nullable', 'string', 'max:20', 'exists:im_price_code,ipc_code'],
        'cct_def_disc_code' => ['nullable', 'string', 'max:10'],
    ];
}
