<?php

namespace App\Http\Controllers\GeneralMaster\Tax;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\Tax\MasterUnitTax;

class MasterUnitTaxController extends ServerMasterController
{
    protected string $modelClass = MasterUnitTax::class;

    protected array $fields = ['gmut_unit_code', 'gmut_unit_desc'];

    protected array $searchable = ['gmut_unit_code', 'gmut_unit_desc'];

    protected array $sortable = ['gmut_unit_code', 'gmut_unit_desc', 'created_at'];

    protected array $uniqueKey = ['gmut_unit_code'];

    protected array $rules = [
        'gmut_unit_code' => ['required', 'string', 'max:10'],
        'gmut_unit_desc' => ['nullable', 'string', 'max:100'],
    ];
}
