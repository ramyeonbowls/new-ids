<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PriceType extends Model
{
    use HasUuids;

    protected $table = 'im_price_code';

    protected $fillable = [
        'ipc_code',
        'ipc_desc',
        'created_by',
        'updated_by',
    ];
}
