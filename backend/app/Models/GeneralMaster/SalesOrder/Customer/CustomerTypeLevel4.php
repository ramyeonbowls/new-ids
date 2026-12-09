<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerTypeLevel4 extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_type_level4';

    protected $fillable = ['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4', 'ct4_cust_desc', 'ct4_cust_short', 'ct4_onebill_flag', 'created_by', 'updated_by'];
}
