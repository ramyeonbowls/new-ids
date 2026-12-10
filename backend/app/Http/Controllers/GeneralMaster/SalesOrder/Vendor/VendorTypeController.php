<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Vendor;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorType;

class VendorTypeController extends ServerMasterController
{
    protected string $modelClass = VendorType::class;

    protected array $fields = ['gvt_vendor_type_code', 'gvt_type_desc'];

    protected array $searchable = ['gvt_vendor_type_code', 'gvt_type_desc'];

    protected array $sortable = ['gvt_vendor_type_code', 'gvt_type_desc', 'created_at'];

    protected array $uniqueKey = ['gvt_vendor_type_code'];

    protected array $rules = [
        'gvt_vendor_type_code' => ['required', 'string', 'max:3'],
        'gvt_type_desc' => ['nullable', 'string', 'max:30'],
    ];
}
