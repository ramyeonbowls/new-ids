<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PackSize extends Model
{
    use HasUuids;

    protected $table = 'im_prd_pack_size';

    protected $fillable = [
        'ips_size_code',
        'ips_size_short_desc',
        'ips_size_long_desc',
        'created_by',
        'updated_by',
    ];
}
