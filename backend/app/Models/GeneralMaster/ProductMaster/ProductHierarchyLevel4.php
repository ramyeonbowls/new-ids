<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductHierarchyLevel4 extends Model
{
    use HasUuids;

    protected $table = 'im_prd_level4';

    protected $fillable = [
        'pl4_line_code',
        'pl4_level2_code',
        'pl4_level3_code',
        'pl4_level4_code',
        'pl4_desc',
        'pl4_long_desc',
        'pl4_competitor',
        'created_by',
        'updated_by',
    ];
}
