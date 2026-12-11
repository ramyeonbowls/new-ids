<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLine extends Model
{
    use HasUuids;

    protected $table = 'im_prd_line';

    protected $fillable = [
        'pl_prd_line_code',
        'pl_prd_line_desc',
        'pl_prd_line_short',
        'pl_competitor_flag',
        'pl_glacc',
        'pl_stock_level',
        'created_by',
        'updated_by',
    ];
}
