<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\CostCenter;

class CostCenterController extends ServerMasterController
{
    protected string $modelClass = CostCenter::class;

    protected array $fields = [
        'msc_code', 'msc_desc', 'msc_depart', 'msc_businis_area',
        'msc_curr_id', 'msc_profit_center', 'msc_status',
    ];

    protected array $searchable = [
        'msc_code', 'msc_desc', 'msc_depart', 'msc_businis_area',
        'msc_curr_id', 'msc_profit_center', 'msc_status',
    ];

    protected array $sortable = [
        'msc_code', 'msc_desc', 'msc_depart', 'msc_businis_area',
        'msc_curr_id', 'msc_profit_center', 'msc_status', 'created_at',
    ];

    protected array $uniqueKey = ['msc_code'];

    protected array $rules = [
        'msc_code' => ['required', 'string', 'max:10'],
        'msc_desc' => ['nullable', 'string', 'max:50'],
        'msc_depart' => ['nullable', 'string', 'max:25'],
        'msc_businis_area' => ['nullable', 'string', 'max:5'],
        'msc_curr_id' => ['nullable', 'string', 'max:5', 'exists:gm_currency,cc_currency_code'],
        'msc_profit_center' => ['nullable', 'string', 'max:10'],
        'msc_status' => ['nullable', 'string', 'size:1', 'in:Y,N'],
    ];
}
