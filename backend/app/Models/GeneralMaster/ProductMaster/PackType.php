<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PackType extends Model
{
    use HasUuids;

    protected $table = 'im_prd_pack_type';

    protected $fillable = [
        'ipt_type_code',
        'ipt_type_short_desc',
        'ipt_type_long_desc',
        'created_by',
        'updated_by',
    ];
}
