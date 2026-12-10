<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerIndustry;

class CustomerIndustryController extends ServerMasterController
{
    protected string $modelClass = CustomerIndustry::class;

    protected array $fields = ['ci_cust_industry', 'ci_cust_industry_desc', 'ci_cust_industry_short'];

    protected array $searchable = ['ci_cust_industry', 'ci_cust_industry_desc', 'ci_cust_industry_short'];

    protected array $sortable = ['ci_cust_industry', 'ci_cust_industry_desc', 'ci_cust_industry_short', 'created_at'];

    protected array $uniqueKey = ['ci_cust_industry'];

    protected array $rules = [
        'ci_cust_industry' => ['required', 'string', 'max:10'],
        'ci_cust_industry_desc' => ['nullable', 'string', 'max:40'],
        'ci_cust_industry_short' => ['nullable', 'string', 'max:30'],
    ];
}
