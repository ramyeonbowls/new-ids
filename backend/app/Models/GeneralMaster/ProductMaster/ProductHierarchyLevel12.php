<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel12 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level12';

    protected $fillable = [
        'pl12_line_code',
        'pl12_level2_code',
        'pl12_level3_code',
        'pl12_level4_code',
        'pl12_level5_code',
        'pl12_level6_code',
        'pl12_level7_code',
        'pl12_level8_code',
        'pl12_level9_code',
        'pl12_level10_code',
        'pl12_level11_code',
        'pl12_level12_code',
        'pl12_desc',
        'pl12_long_desc',
        'pl12_competitor',
        'created_by',
        'updated_by',
    ];
}
