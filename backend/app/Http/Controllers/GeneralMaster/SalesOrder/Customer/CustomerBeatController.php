<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerBeat;

class CustomerBeatController extends ServerMasterController
{
    protected string $modelClass = CustomerBeat::class;

    protected array $fields = ['wc_area_id', 'wc_wilayah_id', 'wc_wilayah_desc'];

    protected array $searchable = ['wc_area_id', 'wc_wilayah_id', 'wc_wilayah_desc'];

    protected array $sortable = ['wc_area_id', 'wc_wilayah_id', 'wc_wilayah_desc', 'created_at'];

    protected array $uniqueKey = ['wc_area_id', 'wc_wilayah_id'];

    protected array $rules = [
        'wc_area_id' => ['required', 'string', 'max:255', 'exists:gm_cust_area,ac_area_id'],
        'wc_wilayah_id' => ['required', 'string', 'max:255'],
        'wc_wilayah_desc' => ['nullable', 'string', 'max:255'],
    ];
}
