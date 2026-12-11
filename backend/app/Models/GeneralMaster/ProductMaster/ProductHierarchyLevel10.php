<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel10 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level10';

    protected $fillable = [
        'pl10_line_code',
        'pl10_level2_code',
        'pl10_level3_code',
        'pl10_level4_code',
        'pl10_level5_code',
        'pl10_level6_code',
        'pl10_level7_code',
        'pl10_level8_code',
        'pl10_level9_code',
        'pl10_level10_code',
        'pl10_desc',
        'pl10_long_desc',
        'pl10_competitor',
        'created_by',
        'updated_by',
    ];
}
