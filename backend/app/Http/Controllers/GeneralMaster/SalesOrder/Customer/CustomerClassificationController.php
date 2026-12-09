<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerClassification;

class CustomerClassificationController extends ServerMasterController
{
    protected string $modelClass = CustomerClassification::class;

    protected array $fields = ['cc_cust_class_code', 'cc_cust_class_desc', 'cc_cust_class_short', 'cc_class_limt', 'cc_def_price_code', 'cc_def_disc_code'];

    protected array $searchable = ['cc_cust_class_code', 'cc_cust_class_desc', 'cc_cust_class_short'];

    protected array $sortable = ['cc_cust_class_code', 'cc_cust_class_desc', 'cc_cust_class_short', 'cc_class_limt', 'created_at'];

    protected array $uniqueKey = ['cc_cust_class_code'];

    protected array $rules = [
        'cc_cust_class_code' => ['required', 'string', 'max:10'],
        'cc_cust_class_desc' => ['nullable', 'string', 'max:100'],
        'cc_cust_class_short' => ['nullable', 'string', 'max:30'],
        'cc_class_limt' => ['nullable', 'numeric'],
        'cc_def_price_code' => ['nullable', 'string', 'max:20', 'exists:im_price_code,ipc_code'],
        'cc_def_disc_code' => ['nullable', 'string', 'max:10'],
    ];
}
