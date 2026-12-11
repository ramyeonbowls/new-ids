<?php

namespace App\Models\GeneralMaster\Inventory;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class WarehouseType extends Model
{
    use HasUuids;

    protected $table = 'im_wh_loc_type';

    protected $fillable = [
        'wt_type_id',
        'wt_type_desc',
        'created_by',
        'updated_by',
    ];
}
