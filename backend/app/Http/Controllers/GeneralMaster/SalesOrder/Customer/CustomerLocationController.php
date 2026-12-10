<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerLocation;

class CustomerLocationController extends ServerMasterController
{
    protected string $modelClass = CustomerLocation::class;

    protected array $fields = ['cl_cust_location', 'cl_cust_location_desc', 'cl_cust_location_short', 'cl_cust_flg_pharmacy'];

    protected array $searchable = ['cl_cust_location', 'cl_cust_location_desc', 'cl_cust_location_short'];

    protected array $sortable = ['cl_cust_location', 'cl_cust_location_desc', 'cl_cust_location_short', 'created_at'];

    protected array $uniqueKey = ['cl_cust_location'];

    protected array $rules = [
        'cl_cust_location' => ['required', 'string', 'max:5'],
        'cl_cust_location_desc' => ['nullable', 'string', 'max:40'],
        'cl_cust_location_short' => ['nullable', 'string', 'max:30'],
        'cl_cust_flg_pharmacy' => ['nullable', 'string', 'size:1'],
    ];
}
