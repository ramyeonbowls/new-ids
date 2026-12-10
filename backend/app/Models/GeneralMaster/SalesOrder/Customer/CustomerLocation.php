<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerLocation extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_location';

    protected $fillable = [
        'cl_cust_location',
        'cl_cust_location_desc',
        'cl_cust_location_short',
        'cl_cust_flg_pharmacy',
        'created_by',
        'updated_by',
    ];
}
