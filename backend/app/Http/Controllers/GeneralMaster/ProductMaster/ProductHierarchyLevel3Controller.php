<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel3;

class ProductHierarchyLevel3Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel3::class;

    protected array $fields = ['pl3_line_code', 'pl3_level2_code', 'pl3_level3_code', 'pl3_desc', 'pl3_long_desc', 'pl3_competitor'];

    protected array $searchable = ['pl3_line_code', 'pl3_level2_code', 'pl3_level3_code', 'pl3_desc', 'pl3_long_desc', 'pl3_competitor'];

    protected array $sortable = ['pl3_line_code', 'pl3_level2_code', 'pl3_level3_code', 'pl3_desc', 'pl3_long_desc', 'pl3_competitor', 'created_at'];

    protected array $uniqueKey = ['pl3_line_code', 'pl3_level2_code', 'pl3_level3_code'];

    protected array $rules = [
        'pl3_line_code' => ['required', 'string', 'max:16'],
        'pl3_level2_code' => ['required', 'string', 'max:16'],
        'pl3_level3_code' => ['required', 'string', 'max:16'],
        'pl3_desc' => ['nullable', 'string', 'max:30'],
        'pl3_long_desc' => ['nullable', 'string', 'max:30'],
        'pl3_competitor' => ['nullable', 'string', 'max:1'],
    ];
}
