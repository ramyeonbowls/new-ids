<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel6;

class ProductHierarchyLevel6Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel6::class;

    protected array $fields = ['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code', 'pl6_level6_code', 'pl6_desc', 'pl6_long_desc', 'pl6_competitor'];

    protected array $searchable = ['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code', 'pl6_level6_code', 'pl6_desc', 'pl6_long_desc', 'pl6_competitor'];

    protected array $sortable = ['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code', 'pl6_level6_code', 'pl6_desc', 'pl6_long_desc', 'pl6_competitor', 'created_at'];

    protected array $uniqueKey = ['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code', 'pl6_level6_code'];

    protected array $rules = [
        'pl6_line_code' => ['required', 'string', 'max:16'],
        'pl6_level2_code' => ['required', 'string', 'max:16'],
        'pl6_level3_code' => ['required', 'string', 'max:16'],
        'pl6_level4_code' => ['required', 'string', 'max:16'],
        'pl6_level5_code' => ['required', 'string', 'max:16'],
        'pl6_level6_code' => ['required', 'string', 'max:16'],
        'pl6_desc' => ['nullable', 'string', 'max:20'],
        'pl6_long_desc' => ['nullable', 'string', 'max:30'],
        'pl6_competitor' => ['nullable', 'string', 'max:1'],
    ];
}
