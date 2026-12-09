<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerTypeLevel2;

class CustomerTypeLevel2Controller extends ServerMasterController
{
    protected string $modelClass = CustomerTypeLevel2::class;

    protected array $fields = ['ct2_cust_type_1', 'ct2_cust_type_2', 'ct2_cust_desc', 'ct2_cust_short', 'ct2_onebill_flag'];

    protected array $searchable = ['ct2_cust_type_1', 'ct2_cust_type_2', 'ct2_cust_desc'];

    protected array $sortable = ['ct2_cust_type_1', 'ct2_cust_type_2', 'ct2_cust_desc', 'created_at'];

    protected array $uniqueKey = ['ct2_cust_type_1', 'ct2_cust_type_2'];

    protected array $rules = [
        'ct2_cust_type_1' => ['required', 'string', 'max:30', 'exists:gm_cust_type,ct_cust_type'],
        'ct2_cust_type_2' => ['required', 'string', 'max:30'],
        'ct2_cust_desc' => ['nullable', 'string', 'max:40'],
        'ct2_cust_short' => ['nullable', 'string', 'max:30'],
        'ct2_onebill_flag' => ['nullable', 'string', 'size:1'],
    ];
}
