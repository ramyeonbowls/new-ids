<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel6 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level6';

    protected $fillable = [
        'pl6_line_code',
        'pl6_level2_code',
        'pl6_level3_code',
        'pl6_level4_code',
        'pl6_level5_code',
        'pl6_level6_code',
        'pl6_desc',
        'pl6_long_desc',
        'pl6_competitor',
        'created_by',
        'updated_by',
    ];
}
