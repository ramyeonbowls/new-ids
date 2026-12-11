<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel2 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level2';

    protected $fillable = [
        'pl2_line_code',
        'pl2_level2_code',
        'pl2_desc',
        'pl2_long_desc',
        'pl2_competitor',
        'pl2_top_id',
        'pl2_flag_promo',
        'created_by',
        'updated_by',
    ];
}
