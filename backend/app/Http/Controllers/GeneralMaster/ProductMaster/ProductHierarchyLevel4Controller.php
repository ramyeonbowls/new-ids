<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel4;

class ProductHierarchyLevel4Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel4::class;

    protected array $fields = ['pl4_line_code', 'pl4_level2_code', 'pl4_level3_code', 'pl4_level4_code', 'pl4_desc', 'pl4_long_desc', 'pl4_competitor'];

    protected array $searchable = ['pl4_line_code', 'pl4_level2_code', 'pl4_level3_code', 'pl4_level4_code', 'pl4_desc', 'pl4_long_desc', 'pl4_competitor'];

    protected array $sortable = ['pl4_line_code', 'pl4_level2_code', 'pl4_level3_code', 'pl4_level4_code', 'pl4_desc', 'pl4_long_desc', 'pl4_competitor', 'created_at'];

    protected array $uniqueKey = ['pl4_line_code', 'pl4_level2_code', 'pl4_level3_code', 'pl4_level4_code'];

    protected array $rules = [
        'pl4_line_code' => ['required', 'string', 'max:16'],
        'pl4_level2_code' => ['required', 'string', 'max:16'],
        'pl4_level3_code' => ['required', 'string', 'max:16'],
        'pl4_level4_code' => ['required', 'string', 'max:16'],
        'pl4_desc' => ['nullable', 'string', 'max:30'],
        'pl4_long_desc' => ['nullable', 'string', 'max:30'],
        'pl4_competitor' => ['nullable', 'string', 'max:1'],
    ];
}
