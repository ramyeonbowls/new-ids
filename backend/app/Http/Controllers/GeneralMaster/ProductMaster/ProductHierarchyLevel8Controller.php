<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel8;

class ProductHierarchyLevel8Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel8::class;

    protected array $fields = ['pl8_line_code', 'pl8_level2_code', 'pl8_level3_code', 'pl8_level4_code', 'pl8_level5_code', 'pl8_level6_code', 'pl8_level7_code', 'pl8_level8_code', 'pl8_desc', 'pl8_long_desc', 'pl8_competitor'];

    protected array $searchable = ['pl8_line_code', 'pl8_level2_code', 'pl8_level3_code', 'pl8_level4_code', 'pl8_level5_code', 'pl8_level6_code', 'pl8_level7_code', 'pl8_level8_code', 'pl8_desc', 'pl8_long_desc', 'pl8_competitor'];

    protected array $sortable = ['pl8_line_code', 'pl8_level2_code', 'pl8_level3_code', 'pl8_level4_code', 'pl8_level5_code', 'pl8_level6_code', 'pl8_level7_code', 'pl8_level8_code', 'pl8_desc', 'pl8_long_desc', 'pl8_competitor', 'created_at'];

    protected array $uniqueKey = ['pl8_line_code', 'pl8_level2_code', 'pl8_level3_code', 'pl8_level4_code', 'pl8_level5_code', 'pl8_level6_code', 'pl8_level7_code', 'pl8_level8_code'];

    protected array $rules = [
        'pl8_line_code' => ['required', 'string', 'max:16'],
        'pl8_level2_code' => ['required', 'string', 'max:16'],
        'pl8_level3_code' => ['required', 'string', 'max:16'],
        'pl8_level4_code' => ['required', 'string', 'max:16'],
        'pl8_level5_code' => ['required', 'string', 'max:16'],
        'pl8_level6_code' => ['required', 'string', 'max:16'],
        'pl8_level7_code' => ['required', 'string', 'max:16'],
        'pl8_level8_code' => ['required', 'string', 'max:16'],
        'pl8_desc' => ['nullable', 'string', 'max:255'],
        'pl8_long_desc' => ['nullable', 'string', 'max:255'],
        'pl8_competitor' => ['nullable', 'string', 'max:255'],
    ];
}
