<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel5 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level5';

    protected $fillable = [
        'pl5_line_code',
        'pl5_level2_code',
        'pl5_level3_code',
        'pl5_level4_code',
        'pl5_level5_code',
        'pl5_desc',
        'pl5_long_desc',
        'pl5_competitor',
        'created_by',
        'updated_by',
    ];
}
