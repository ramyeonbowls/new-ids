<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel8 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level8';

    protected $fillable = [
        'pl8_line_code',
        'pl8_level2_code',
        'pl8_level3_code',
        'pl8_level4_code',
        'pl8_level5_code',
        'pl8_level6_code',
        'pl8_level7_code',
        'pl8_level8_code',
        'pl8_desc',
        'pl8_long_desc',
        'pl8_competitor',
        'created_by',
        'updated_by',
    ];
}
