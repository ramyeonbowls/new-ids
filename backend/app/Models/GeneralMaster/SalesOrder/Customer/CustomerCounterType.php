<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerCounterType extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_counter_type';

    protected $fillable = ['cct_cust_counter_type', 'cct_cust_counter_type_desc', 'cct_cust_counter_type_short', 'cct_def_price_code', 'cct_def_disc_code', 'created_by', 'updated_by'];
}
