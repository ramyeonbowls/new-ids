<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel12;

class ProductHierarchyLevel12Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel12::class;

    protected array $fields = ['pl12_line_code', 'pl12_level2_code', 'pl12_level3_code', 'pl12_level4_code', 'pl12_level5_code', 'pl12_level6_code', 'pl12_level7_code', 'pl12_level8_code', 'pl12_level9_code', 'pl12_level10_code', 'pl12_level11_code', 'pl12_level12_code', 'pl12_desc', 'pl12_long_desc', 'pl12_competitor'];

    protected array $searchable = ['pl12_line_code', 'pl12_level2_code', 'pl12_level3_code', 'pl12_level4_code', 'pl12_level5_code', 'pl12_level6_code', 'pl12_level7_code', 'pl12_level8_code', 'pl12_level9_code', 'pl12_level10_code', 'pl12_level11_code', 'pl12_level12_code', 'pl12_desc', 'pl12_long_desc', 'pl12_competitor'];

    protected array $sortable = ['pl12_line_code', 'pl12_level2_code', 'pl12_level3_code', 'pl12_level4_code', 'pl12_level5_code', 'pl12_level6_code', 'pl12_level7_code', 'pl12_level8_code', 'pl12_level9_code', 'pl12_level10_code', 'pl12_level11_code', 'pl12_level12_code', 'pl12_desc', 'pl12_long_desc', 'pl12_competitor', 'created_at'];

    protected array $uniqueKey = ['pl12_line_code', 'pl12_level2_code', 'pl12_level3_code', 'pl12_level4_code', 'pl12_level5_code', 'pl12_level6_code', 'pl12_level7_code', 'pl12_level8_code', 'pl12_level9_code', 'pl12_level10_code', 'pl12_level11_code', 'pl12_level12_code'];

    protected array $rules = [
        'pl12_line_code' => ['required', 'string', 'max:16'],
        'pl12_level2_code' => ['required', 'string', 'max:16'],
        'pl12_level3_code' => ['required', 'string', 'max:16'],
        'pl12_level4_code' => ['required', 'string', 'max:16'],
        'pl12_level5_code' => ['required', 'string', 'max:16'],
        'pl12_level6_code' => ['required', 'string', 'max:16'],
        'pl12_level7_code' => ['required', 'string', 'max:16'],
        'pl12_level8_code' => ['required', 'string', 'max:16'],
        'pl12_level9_code' => ['required', 'string', 'max:16'],
        'pl12_level10_code' => ['required', 'string', 'max:16'],
        'pl12_level11_code' => ['required', 'string', 'max:16'],
        'pl12_level12_code' => ['required', 'string', 'max:16'],
        'pl12_desc' => ['nullable', 'string', 'max:255'],
        'pl12_long_desc' => ['nullable', 'string', 'max:255'],
        'pl12_competitor' => ['nullable', 'string', 'max:255'],
    ];
}
