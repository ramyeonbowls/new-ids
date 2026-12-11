<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLevel2;

class ProductHierarchyLevel2Controller extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLevel2::class;

    protected array $fields = ['pl2_line_code', 'pl2_level2_code', 'pl2_desc', 'pl2_long_desc', 'pl2_competitor', 'pl2_top_id', 'pl2_flag_promo'];

    protected array $searchable = ['pl2_line_code', 'pl2_level2_code', 'pl2_desc', 'pl2_long_desc', 'pl2_competitor', 'pl2_top_id', 'pl2_flag_promo'];

    protected array $sortable = ['pl2_line_code', 'pl2_level2_code', 'pl2_desc', 'pl2_long_desc', 'pl2_competitor', 'pl2_top_id', 'pl2_flag_promo', 'created_at'];

    protected array $uniqueKey = ['pl2_line_code', 'pl2_level2_code'];

    protected array $rules = [
        'pl2_line_code' => ['required', 'string', 'max:16'],
        'pl2_level2_code' => ['required', 'string', 'max:16'],
        'pl2_desc' => ['nullable', 'string', 'max:20'],
        'pl2_long_desc' => ['nullable', 'string', 'max:30'],
        'pl2_competitor' => ['nullable', 'string', 'max:1'],
        'pl2_top_id' => ['nullable', 'string', 'max:5'],
        'pl2_flag_promo' => ['nullable', 'string', 'max:1'],
    ];
}
