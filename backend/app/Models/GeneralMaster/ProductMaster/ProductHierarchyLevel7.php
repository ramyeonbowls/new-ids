<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel7 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level7';

    protected $fillable = [
        'pl7_line_code',
        'pl7_level2_code',
        'pl7_level3_code',
        'pl7_level4_code',
        'pl7_level5_code',
        'pl7_level6_code',
        'pl7_level7_code',
        'pl7_desc',
        'pl7_long_desc',
        'pl7_competitor',
        'created_by',
        'updated_by',
    ];
}
