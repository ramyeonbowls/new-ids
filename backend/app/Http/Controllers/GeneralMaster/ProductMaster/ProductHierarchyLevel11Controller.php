<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel11;

class ProductHierarchyLevel11Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel11::class;

    protected array $fields = ['pl11_line_code', 'pl11_level2_code', 'pl11_level3_code', 'pl11_level4_code', 'pl11_level5_code', 'pl11_level6_code', 'pl11_level7_code', 'pl11_level8_code', 'pl11_level9_code', 'pl11_level10_code', 'pl11_level11_code', 'pl11_desc', 'pl11_long_desc', 'pl11_competitor'];

    protected array $searchable = ['pl11_line_code', 'pl11_level2_code', 'pl11_level3_code', 'pl11_level4_code', 'pl11_level5_code', 'pl11_level6_code', 'pl11_level7_code', 'pl11_level8_code', 'pl11_level9_code', 'pl11_level10_code', 'pl11_level11_code', 'pl11_desc', 'pl11_long_desc', 'pl11_competitor'];

    protected array $sortable = ['pl11_line_code', 'pl11_level2_code', 'pl11_level3_code', 'pl11_level4_code', 'pl11_level5_code', 'pl11_level6_code', 'pl11_level7_code', 'pl11_level8_code', 'pl11_level9_code', 'pl11_level10_code', 'pl11_level11_code', 'pl11_desc', 'pl11_long_desc', 'pl11_competitor', 'created_at'];

    protected array $uniqueKey = ['pl11_line_code', 'pl11_level2_code', 'pl11_level3_code', 'pl11_level4_code', 'pl11_level5_code', 'pl11_level6_code', 'pl11_level7_code', 'pl11_level8_code', 'pl11_level9_code', 'pl11_level10_code', 'pl11_level11_code'];

    protected array $rules = [
        'pl11_line_code' => ['required', 'string', 'max:16'],
        'pl11_level2_code' => ['required', 'string', 'max:16'],
        'pl11_level3_code' => ['required', 'string', 'max:16'],
        'pl11_level4_code' => ['required', 'string', 'max:16'],
        'pl11_level5_code' => ['required', 'string', 'max:16'],
        'pl11_level6_code' => ['required', 'string', 'max:16'],
        'pl11_level7_code' => ['required', 'string', 'max:16'],
        'pl11_level8_code' => ['required', 'string', 'max:16'],
        'pl11_level9_code' => ['required', 'string', 'max:16'],
        'pl11_level10_code' => ['required', 'string', 'max:16'],
        'pl11_level11_code' => ['required', 'string', 'max:16'],
        'pl11_desc' => ['nullable', 'string', 'max:255'],
        'pl11_long_desc' => ['nullable', 'string', 'max:255'],
        'pl11_competitor' => ['nullable', 'string', 'max:255'],
    ];
}
