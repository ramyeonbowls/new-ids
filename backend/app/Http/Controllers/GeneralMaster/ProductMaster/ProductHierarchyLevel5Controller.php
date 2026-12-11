<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel5;

class ProductHierarchyLevel5Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel5::class;

    protected array $fields = ['pl5_line_code', 'pl5_level2_code', 'pl5_level3_code', 'pl5_level4_code', 'pl5_level5_code', 'pl5_desc', 'pl5_long_desc', 'pl5_competitor'];

    protected array $searchable = ['pl5_line_code', 'pl5_level2_code', 'pl5_level3_code', 'pl5_level4_code', 'pl5_level5_code', 'pl5_desc', 'pl5_long_desc', 'pl5_competitor'];

    protected array $sortable = ['pl5_line_code', 'pl5_level2_code', 'pl5_level3_code', 'pl5_level4_code', 'pl5_level5_code', 'pl5_desc', 'pl5_long_desc', 'pl5_competitor', 'created_at'];

    protected array $uniqueKey = ['pl5_line_code', 'pl5_level2_code', 'pl5_level3_code', 'pl5_level4_code', 'pl5_level5_code'];

    protected array $rules = [
        'pl5_line_code' => ['required', 'string', 'max:16'],
        'pl5_level2_code' => ['required', 'string', 'max:16'],
        'pl5_level3_code' => ['required', 'string', 'max:16'],
        'pl5_level4_code' => ['required', 'string', 'max:16'],
        'pl5_level5_code' => ['required', 'string', 'max:16'],
        'pl5_desc' => ['nullable', 'string', 'max:20'],
        'pl5_long_desc' => ['nullable', 'string', 'max:30'],
        'pl5_competitor' => ['nullable', 'string', 'max:1'],
    ];
}
