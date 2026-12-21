<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\UOMMaster;

class UOMMasterController extends ServerMasterController
{
    protected string $modelClass = UOMMaster::class;

    protected array $fields = [
        'pmc_uom_code', 'pmc_uom_description', 'pmc_remarks', 'pmc_unit_code',
    ];

    protected array $searchable = [
        'pmc_uom_code', 'pmc_uom_description', 'pmc_remarks', 'pmc_unit_code',
    ];

    protected array $sortable = [
        'pmc_uom_code', 'pmc_uom_description', 'pmc_remarks', 'pmc_unit_code', 'created_at',
    ];

    protected array $uniqueKey = ['pmc_uom_code'];

    protected array $rules = [
        'pmc_uom_code' => ['required', 'string', 'max:6'],
        'pmc_uom_description' => ['nullable', 'string', 'max:40'],
        'pmc_remarks' => ['nullable', 'string', 'max:30'],
        'pmc_unit_code' => ['nullable', 'string', 'max:10', 'exists:gm_unit_tax,gmut_unit_code'],
    ];
}
