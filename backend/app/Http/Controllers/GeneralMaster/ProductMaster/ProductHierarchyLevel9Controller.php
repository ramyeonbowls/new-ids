<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel9;

class ProductHierarchyLevel9Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel9::class;

    protected array $fields = ['pl9_line_code', 'pl9_level2_code', 'pl9_level3_code', 'pl9_level4_code', 'pl9_level5_code', 'pl9_level6_code', 'pl9_level7_code', 'pl9_level8_code', 'pl9_level9_code', 'pl9_desc', 'pl9_long_desc', 'pl9_competitor'];

    protected array $searchable = ['pl9_line_code', 'pl9_level2_code', 'pl9_level3_code', 'pl9_level4_code', 'pl9_level5_code', 'pl9_level6_code', 'pl9_level7_code', 'pl9_level8_code', 'pl9_level9_code', 'pl9_desc', 'pl9_long_desc', 'pl9_competitor'];

    protected array $sortable = ['pl9_line_code', 'pl9_level2_code', 'pl9_level3_code', 'pl9_level4_code', 'pl9_level5_code', 'pl9_level6_code', 'pl9_level7_code', 'pl9_level8_code', 'pl9_level9_code', 'pl9_desc', 'pl9_long_desc', 'pl9_competitor', 'created_at'];

    protected array $uniqueKey = ['pl9_line_code', 'pl9_level2_code', 'pl9_level3_code', 'pl9_level4_code', 'pl9_level5_code', 'pl9_level6_code', 'pl9_level7_code', 'pl9_level8_code', 'pl9_level9_code'];

    protected array $rules = [
        'pl9_line_code' => ['required', 'string', 'max:16'],
        'pl9_level2_code' => ['required', 'string', 'max:16'],
        'pl9_level3_code' => ['required', 'string', 'max:16'],
        'pl9_level4_code' => ['required', 'string', 'max:16'],
        'pl9_level5_code' => ['required', 'string', 'max:16'],
        'pl9_level6_code' => ['required', 'string', 'max:16'],
        'pl9_level7_code' => ['required', 'string', 'max:16'],
        'pl9_level8_code' => ['required', 'string', 'max:16'],
        'pl9_level9_code' => ['required', 'string', 'max:16'],
        'pl9_desc' => ['nullable', 'string', 'max:255'],
        'pl9_long_desc' => ['nullable', 'string', 'max:255'],
        'pl9_competitor' => ['nullable', 'string', 'max:255'],
    ];
}
