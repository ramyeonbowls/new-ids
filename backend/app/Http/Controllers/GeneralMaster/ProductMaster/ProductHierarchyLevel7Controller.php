<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel7;

class ProductHierarchyLevel7Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel7::class;

    protected array $fields = ['pl7_line_code', 'pl7_level2_code', 'pl7_level3_code', 'pl7_level4_code', 'pl7_level5_code', 'pl7_level6_code', 'pl7_level7_code', 'pl7_desc', 'pl7_long_desc', 'pl7_competitor'];

    protected array $searchable = ['pl7_line_code', 'pl7_level2_code', 'pl7_level3_code', 'pl7_level4_code', 'pl7_level5_code', 'pl7_level6_code', 'pl7_level7_code', 'pl7_desc', 'pl7_long_desc', 'pl7_competitor'];

    protected array $sortable = ['pl7_line_code', 'pl7_level2_code', 'pl7_level3_code', 'pl7_level4_code', 'pl7_level5_code', 'pl7_level6_code', 'pl7_level7_code', 'pl7_desc', 'pl7_long_desc', 'pl7_competitor', 'created_at'];

    protected array $uniqueKey = ['pl7_line_code', 'pl7_level2_code', 'pl7_level3_code', 'pl7_level4_code', 'pl7_level5_code', 'pl7_level6_code', 'pl7_level7_code'];

    protected array $rules = [
        'pl7_line_code' => ['required', 'string', 'max:16'],
        'pl7_level2_code' => ['required', 'string', 'max:16'],
        'pl7_level3_code' => ['required', 'string', 'max:16'],
        'pl7_level4_code' => ['required', 'string', 'max:16'],
        'pl7_level5_code' => ['required', 'string', 'max:16'],
        'pl7_level6_code' => ['required', 'string', 'max:16'],
        'pl7_level7_code' => ['required', 'string', 'max:16'],
        'pl7_desc' => ['nullable', 'string', 'max:255'],
        'pl7_long_desc' => ['nullable', 'string', 'max:255'],
        'pl7_competitor' => ['nullable', 'string', 'max:255'],
    ];
}
