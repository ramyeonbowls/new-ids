<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerSubBeat;

class CustomerSubBeatController extends ServerMasterController
{
    protected string $modelClass = CustomerSubBeat::class;

    protected array $fields = ['rc_area_id', 'rc_wilayah_id', 'rc_rayon_id', 'rc_rayon_desc', 'rc_rayon_postcode'];

    protected array $searchable = ['rc_area_id', 'rc_wilayah_id', 'rc_rayon_id', 'rc_rayon_desc'];

    protected array $sortable = ['rc_area_id', 'rc_wilayah_id', 'rc_rayon_id', 'rc_rayon_desc', 'created_at'];

    protected array $uniqueKey = ['rc_area_id', 'rc_wilayah_id', 'rc_rayon_id'];

    protected array $rules = [
        'rc_area_id' => ['required', 'string', 'max:255', 'exists:gm_cust_area,ac_area_id'],
        'rc_wilayah_id' => ['required', 'string', 'max:255'],
        'rc_rayon_id' => ['required', 'string', 'max:255'],
        'rc_rayon_desc' => ['nullable', 'string', 'max:255'],
        'rc_rayon_postcode' => ['nullable', 'string', 'max:10'],
    ];
}
