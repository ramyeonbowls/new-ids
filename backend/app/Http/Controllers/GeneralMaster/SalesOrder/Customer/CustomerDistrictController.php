<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerDistrict;

class CustomerDistrictController extends ServerMasterController
{
    protected string $modelClass = CustomerDistrict::class;

    protected array $fields = ['ac_area_id', 'ac_area_desc'];

    protected array $searchable = ['ac_area_id', 'ac_area_desc'];

    protected array $sortable = ['ac_area_id', 'ac_area_desc', 'created_at'];

    protected array $uniqueKey = ['ac_area_id'];

    protected array $rules = [
        'ac_area_id' => ['required', 'string', 'max:255'],
        'ac_area_desc' => ['nullable', 'string', 'max:255'],
    ];
}
