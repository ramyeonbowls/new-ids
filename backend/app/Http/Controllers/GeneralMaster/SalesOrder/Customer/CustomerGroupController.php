<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerGroup;

class CustomerGroupController extends ServerMasterController
{
    protected string $modelClass = CustomerGroup::class;

    protected array $fields = ['cg_cust_group', 'cg_cust_group_desc', 'cg_cust_group_short', 'cg_def_price_code', 'cg_def_disc_code'];

    protected array $searchable = ['cg_cust_group', 'cg_cust_group_desc', 'cg_cust_group_short'];

    protected array $sortable = ['cg_cust_group', 'cg_cust_group_desc', 'cg_cust_group_short', 'created_at'];

    protected array $uniqueKey = ['cg_cust_group'];

    protected array $rules = [
        'cg_cust_group' => ['required', 'string', 'max:10'],
        'cg_cust_group_desc' => ['nullable', 'string', 'max:40'],
        'cg_cust_group_short' => ['nullable', 'string', 'max:30'],
        'cg_def_price_code' => ['nullable', 'string', 'max:20', 'exists:im_price_code,ipc_code'],
        'cg_def_disc_code' => ['nullable', 'string', 'max:10'],
    ];
}
