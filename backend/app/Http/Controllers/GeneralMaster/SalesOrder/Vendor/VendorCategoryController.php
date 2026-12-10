<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Vendor;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorCategory;

class VendorCategoryController extends ServerMasterController
{
    protected string $modelClass = VendorCategory::class;

    protected array $fields = ['gvo_vendor_category_code', 'gvo_category_desc', 'gvo_remark'];

    protected array $searchable = ['gvo_vendor_category_code', 'gvo_category_desc', 'gvo_remark'];

    protected array $sortable = ['gvo_vendor_category_code', 'gvo_category_desc', 'gvo_remark', 'created_at'];

    protected array $uniqueKey = ['gvo_vendor_category_code'];

    protected array $rules = [
        'gvo_vendor_category_code' => ['required', 'string', 'max:5'],
        'gvo_category_desc' => ['nullable', 'string', 'max:30'],
        'gvo_remark' => ['nullable', 'string', 'max:50'],
    ];
}
