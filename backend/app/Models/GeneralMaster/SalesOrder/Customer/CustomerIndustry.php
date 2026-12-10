<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerIndustry extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_industry';

    protected $fillable = [
        'ci_cust_industry',
        'ci_cust_industry_desc',
        'ci_cust_industry_short',
        'created_by',
        'updated_by',
    ];
}
