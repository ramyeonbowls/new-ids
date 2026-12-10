<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerMarket;

class CustomerMarketController extends ServerMasterController
{
    protected string $modelClass = CustomerMarket::class;

    protected array $fields = ['psr_pasar_id', 'psr_sort_desc', 'psr_long_desc'];

    protected array $searchable = ['psr_pasar_id', 'psr_sort_desc', 'psr_long_desc'];

    protected array $sortable = ['psr_pasar_id', 'psr_sort_desc', 'psr_long_desc', 'created_at'];

    protected array $uniqueKey = ['psr_pasar_id'];

    protected array $rules = [
        'psr_pasar_id' => ['required', 'string', 'max:5'],
        'psr_sort_desc' => ['nullable', 'string', 'max:20'],
        'psr_long_desc' => ['nullable', 'string', 'max:50'],
    ];
}
