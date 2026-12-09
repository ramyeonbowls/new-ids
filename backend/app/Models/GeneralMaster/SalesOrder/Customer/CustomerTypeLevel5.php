<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerTypeLevel5 extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_type_level5';

    protected $fillable = ['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4', 'ct5_cust_type_5', 'ct5_cust_desc', 'ct5_cust_short', 'ct5_onebill_flag', 'created_by', 'updated_by'];
}
