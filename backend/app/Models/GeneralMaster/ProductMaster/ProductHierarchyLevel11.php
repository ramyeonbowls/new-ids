<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel11 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level11';

    protected $fillable = [
        'pl11_line_code',
        'pl11_level2_code',
        'pl11_level3_code',
        'pl11_level4_code',
        'pl11_level5_code',
        'pl11_level6_code',
        'pl11_level7_code',
        'pl11_level8_code',
        'pl11_level9_code',
        'pl11_level10_code',
        'pl11_level11_code',
        'pl11_desc',
        'pl11_long_desc',
        'pl11_competitor',
        'created_by',
        'updated_by',
    ];
}
