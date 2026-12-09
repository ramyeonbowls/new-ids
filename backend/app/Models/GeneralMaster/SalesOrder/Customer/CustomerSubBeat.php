<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerSubBeat extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_rayon';

    protected $fillable = [
        'rc_area_id',
        'rc_wilayah_id',
        'rc_rayon_id',
        'rc_rayon_desc',
        'rc_rayon_postcode',
        'created_by',
        'updated_by',
    ];
}
