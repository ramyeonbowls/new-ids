<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerTypeLevel3 extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_type_level3';

    protected $fillable = ['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3', 'ct3_cust_desc', 'ct3_cust_short', 'ct3_onebill_flag', 'created_by', 'updated_by'];
}
