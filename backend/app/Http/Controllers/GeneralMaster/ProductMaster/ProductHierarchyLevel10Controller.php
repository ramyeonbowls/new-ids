<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel10;

class ProductHierarchyLevel10Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel10::class;

    protected array $fields = ['pl10_line_code', 'pl10_level2_code', 'pl10_level3_code', 'pl10_level4_code', 'pl10_level5_code', 'pl10_level6_code', 'pl10_level7_code', 'pl10_level8_code', 'pl10_level9_code', 'pl10_level10_code', 'pl10_desc', 'pl10_long_desc', 'pl10_competitor'];

    protected array $searchable = ['pl10_line_code', 'pl10_level2_code', 'pl10_level3_code', 'pl10_level4_code', 'pl10_level5_code', 'pl10_level6_code', 'pl10_level7_code', 'pl10_level8_code', 'pl10_level9_code', 'pl10_level10_code', 'pl10_desc', 'pl10_long_desc', 'pl10_competitor'];

    protected array $sortable = ['pl10_line_code', 'pl10_level2_code', 'pl10_level3_code', 'pl10_level4_code', 'pl10_level5_code', 'pl10_level6_code', 'pl10_level7_code', 'pl10_level8_code', 'pl10_level9_code', 'pl10_level10_code', 'pl10_desc', 'pl10_long_desc', 'pl10_competitor', 'created_at'];

    protected array $uniqueKey = ['pl10_line_code', 'pl10_level2_code', 'pl10_level3_code', 'pl10_level4_code', 'pl10_level5_code', 'pl10_level6_code', 'pl10_level7_code', 'pl10_level8_code', 'pl10_level9_code', 'pl10_level10_code'];

    protected array $rules = [
        'pl10_line_code' => ['required', 'string', 'max:16'],
        'pl10_level2_code' => ['required', 'string', 'max:16'],
        'pl10_level3_code' => ['required', 'string', 'max:16'],
        'pl10_level4_code' => ['required', 'string', 'max:16'],
        'pl10_level5_code' => ['required', 'string', 'max:16'],
        'pl10_level6_code' => ['required', 'string', 'max:16'],
        'pl10_level7_code' => ['required', 'string', 'max:16'],
        'pl10_level8_code' => ['required', 'string', 'max:16'],
        'pl10_level9_code' => ['required', 'string', 'max:16'],
        'pl10_level10_code' => ['required', 'string', 'max:16'],
        'pl10_desc' => ['nullable', 'string', 'max:255'],
        'pl10_long_desc' => ['nullable', 'string', 'max:255'],
        'pl10_competitor' => ['nullable', 'string', 'max:255'],
    ];
}
