<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel3 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level3';

    protected $fillable = [
        'pl3_line_code',
        'pl3_level2_code',
        'pl3_level3_code',
        'pl3_desc',
        'pl3_long_desc',
        'pl3_competitor',
        'created_by',
        'updated_by',
    ];
}
