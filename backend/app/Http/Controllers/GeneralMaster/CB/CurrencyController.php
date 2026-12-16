<?php

namespace App\Http\Controllers\GeneralMaster\CB;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\CB\Currency;

class CurrencyController extends ServerMasterController
{
    protected string $modelClass = Currency::class;

    protected array $fields = ['cc_currency_code', 'cc_currency_desc', 'cc_currency_type', 'cc_upp_rate_to_home', 'cc_mdl_rate_to_home', 'cc_low_rate_to_home', 'cc_remarks'];

    protected array $searchable = ['cc_currency_code', 'cc_currency_desc', 'cc_currency_type', 'cc_remarks'];

    protected array $sortable = ['cc_currency_code', 'cc_currency_desc', 'cc_currency_type', 'cc_upp_rate_to_home', 'cc_mdl_rate_to_home', 'cc_low_rate_to_home', 'created_at'];

    protected array $uniqueKey = ['cc_currency_code'];

    protected array $rules = [
        'cc_currency_code' => ['required', 'string', 'max:5'],
        'cc_currency_desc' => ['nullable', 'string', 'max:30'],
        'cc_currency_type' => ['nullable', 'string', 'max:1'],
        'cc_upp_rate_to_home' => ['nullable', 'numeric'],
        'cc_mdl_rate_to_home' => ['nullable', 'numeric'],
        'cc_low_rate_to_home' => ['nullable', 'numeric'],
        'cc_remarks' => ['nullable', 'string', 'max:50'],
    ];
}
