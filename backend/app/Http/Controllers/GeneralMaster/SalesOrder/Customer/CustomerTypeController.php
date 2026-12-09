<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerType;

class CustomerTypeController extends ServerMasterController
{
    protected string $modelClass = CustomerType::class;

    protected array $fields = ['ct_cust_type', 'ct_cust_desc', 'ct_cust_short', 'ct_def_price_code', 'ct_def_disc_code', 'ct_cust_title', 'ct_cust_tolerance'];

    protected array $searchable = ['ct_cust_type', 'ct_cust_desc', 'ct_cust_short'];

    protected array $sortable = ['ct_cust_type', 'ct_cust_desc', 'ct_cust_short', 'created_at'];

    protected array $uniqueKey = ['ct_cust_type'];

    protected array $rules = [
        'ct_cust_type' => ['required', 'string', 'max:12'],
        'ct_cust_desc' => ['nullable', 'string', 'max:40'],
        'ct_cust_short' => ['nullable', 'string', 'max:30'],
        'ct_def_price_code' => ['nullable', 'string', 'max:10', 'exists:im_price_code,ipc_code'],
        'ct_def_disc_code' => ['nullable', 'string', 'max:10'],
        'ct_cust_title' => ['nullable', 'string', 'max:10', 'exists:gm_cust_title,ct_cust_title_code'],
        'ct_cust_tolerance' => ['nullable', 'integer'],
    ];
}
