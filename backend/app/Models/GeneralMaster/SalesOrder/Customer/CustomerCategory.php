<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerCategory extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_cat';

    protected $fillable = ['ctg_cust_type', 'ctg_cust_desc', 'ctg_cust_short', 'ctg_def_price_code', 'ctg_def_disc_code', 'created_by', 'updated_by'];
}
