<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerType extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_type';

    protected $fillable = ['ct_cust_type', 'ct_cust_desc', 'ct_cust_short', 'ct_def_price_code', 'ct_def_disc_code', 'ct_cust_title', 'ct_cust_tolerance', 'created_by', 'updated_by'];
}
