<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerDistrict extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_area';

    protected $fillable = ['ac_area_id', 'ac_area_desc', 'created_by', 'updated_by'];
}
