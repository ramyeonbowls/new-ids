<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerGroup extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_group';

    protected $fillable = ['cg_cust_group', 'cg_cust_group_desc', 'cg_cust_group_short', 'cg_def_price_code', 'cg_def_disc_code', 'created_by', 'updated_by'];
}
