<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Vendor;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorClassification;

class VendorClassificationController extends ServerMasterController
{
    protected string $modelClass = VendorClassification::class;

    protected array $fields = ['gvc_vendor_class_code', 'gvc_class_desc', 'gvc_remark'];

    protected array $searchable = ['gvc_vendor_class_code', 'gvc_class_desc', 'gvc_remark'];

    protected array $sortable = ['gvc_vendor_class_code', 'gvc_class_desc', 'gvc_remark', 'created_at'];

    protected array $uniqueKey = ['gvc_vendor_class_code'];

    protected array $rules = [
        'gvc_vendor_class_code' => ['required', 'string', 'max:5'],
        'gvc_class_desc' => ['nullable', 'string', 'max:30'],
        'gvc_remark' => ['nullable', 'string', 'max:50'],
    ];
}
