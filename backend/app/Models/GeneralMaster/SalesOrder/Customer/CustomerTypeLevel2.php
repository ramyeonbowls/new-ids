<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerTypeLevel2 extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_type_level2';

    protected $fillable = ['ct2_cust_type_1', 'ct2_cust_type_2', 'ct2_cust_desc', 'ct2_cust_short', 'ct2_onebill_flag', 'created_by', 'updated_by'];
}
