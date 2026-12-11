<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductHierarchyLine;

class ProductHierarchyLineController extends ServerMasterController
{
    protected string $modelClass = ProductHierarchyLine::class;

    protected array $fields = ['pl_prd_line_code', 'pl_prd_line_desc', 'pl_prd_line_short', 'pl_competitor_flag', 'pl_glacc', 'pl_stock_level'];

    protected array $searchable = ['pl_prd_line_code', 'pl_prd_line_desc', 'pl_prd_line_short', 'pl_competitor_flag', 'pl_glacc', 'pl_stock_level'];

    protected array $sortable = ['pl_prd_line_code', 'pl_prd_line_desc', 'pl_prd_line_short', 'pl_competitor_flag', 'pl_glacc', 'pl_stock_level', 'created_at'];

    protected array $uniqueKey = ['pl_prd_line_code'];

    protected array $rules = [
        'pl_prd_line_code' => ['required', 'string', 'max:16'],
        'pl_prd_line_desc' => ['nullable', 'string', 'max:200'],
        'pl_prd_line_short' => ['nullable', 'string', 'max:100'],
        'pl_competitor_flag' => ['nullable', 'string', 'max:1'],
        'pl_glacc' => ['nullable', 'string', 'max:20'],
        'pl_stock_level' => ['nullable', 'integer'],
    ];
}
