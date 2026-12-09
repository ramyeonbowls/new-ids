<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerCategory;

class CustomerCategoryController extends ServerMasterController
{
    protected string $modelClass = CustomerCategory::class;

    protected array $fields = ['ctg_cust_type', 'ctg_cust_desc', 'ctg_cust_short', 'ctg_def_price_code', 'ctg_def_disc_code'];

    protected array $searchable = ['ctg_cust_type', 'ctg_cust_desc', 'ctg_cust_short'];

    protected array $sortable = ['ctg_cust_type', 'ctg_cust_desc', 'ctg_cust_short', 'created_at'];

    protected array $uniqueKey = ['ctg_cust_type'];

    protected array $rules = [
        'ctg_cust_type' => ['required', 'string', 'max:10'],
        'ctg_cust_desc' => ['nullable', 'string', 'max:100'],
        'ctg_cust_short' => ['nullable', 'string', 'max:30'],
        'ctg_def_price_code' => ['nullable', 'string', 'max:20', 'exists:im_price_code,ipc_code'],
        'ctg_def_disc_code' => ['nullable', 'string', 'max:10'],
    ];
}
