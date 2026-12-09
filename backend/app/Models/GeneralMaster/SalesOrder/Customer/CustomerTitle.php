<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerTitle extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_title';

    protected $fillable = [
        'ct_cust_title_code',
        'ct_cust_title',
        'ct_cust_title_desc',
        'created_by',
        'updated_by',
    ];
}
