<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel9 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level9';

    protected $fillable = [
        'pl9_line_code',
        'pl9_level2_code',
        'pl9_level3_code',
        'pl9_level4_code',
        'pl9_level5_code',
        'pl9_level6_code',
        'pl9_level7_code',
        'pl9_level8_code',
        'pl9_level9_code',
        'pl9_desc',
        'pl9_long_desc',
        'pl9_competitor',
        'created_by',
        'updated_by',
    ];
}
