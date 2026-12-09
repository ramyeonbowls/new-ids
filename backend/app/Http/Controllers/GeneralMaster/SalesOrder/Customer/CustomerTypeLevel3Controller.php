<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel3;

class CustomerTypeLevel3Controller extends ServerMasterController
{
    protected string $modelClass = CustomerTypeLevel3::class;

    protected array $fields = ['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3', 'ct3_cust_desc', 'ct3_cust_short', 'ct3_onebill_flag'];

    protected array $searchable = ['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3', 'ct3_cust_desc'];

    protected array $sortable = ['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3', 'ct3_cust_desc', 'created_at'];

    protected array $uniqueKey = ['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3'];

    protected array $rules = [
        'ct3_cust_type_1' => ['required', 'string', 'max:30'],
        'ct3_cust_type_2' => ['required', 'string', 'max:30'],
        'ct3_cust_type_3' => ['required', 'string', 'max:30'],
        'ct3_cust_desc' => ['nullable', 'string', 'max:40'],
        'ct3_cust_short' => ['nullable', 'string', 'max:30'],
        'ct3_onebill_flag' => ['nullable', 'string', 'size:1'],
    ];
}
