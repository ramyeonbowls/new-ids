<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerBeat extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_wilayah';

    protected $fillable = ['wc_area_id', 'wc_wilayah_id', 'wc_wilayah_desc', 'created_by', 'updated_by'];
}
