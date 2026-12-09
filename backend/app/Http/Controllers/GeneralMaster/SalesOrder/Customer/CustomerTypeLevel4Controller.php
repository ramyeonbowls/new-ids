<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel4;

class CustomerTypeLevel4Controller extends ServerMasterController
{
    protected string $modelClass = CustomerTypeLevel4::class;

    protected array $fields = ['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4', 'ct4_cust_desc', 'ct4_cust_short', 'ct4_onebill_flag'];

    protected array $searchable = ['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4', 'ct4_cust_desc'];

    protected array $sortable = ['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4', 'ct4_cust_desc', 'created_at'];

    protected array $uniqueKey = ['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4'];

    protected array $rules = [
        'ct4_cust_type_1' => ['required', 'string', 'max:30'],
        'ct4_cust_type_2' => ['required', 'string', 'max:30'],
        'ct4_cust_type_3' => ['required', 'string', 'max:30'],
        'ct4_cust_type_4' => ['required', 'string', 'max:30'],
        'ct4_cust_desc' => ['nullable', 'string', 'max:40'],
        'ct4_cust_short' => ['nullable', 'string', 'max:30'],
        'ct4_onebill_flag' => ['nullable', 'string', 'size:1'],
    ];
}
