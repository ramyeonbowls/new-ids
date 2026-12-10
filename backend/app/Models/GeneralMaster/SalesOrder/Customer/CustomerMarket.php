<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerMarket extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_market';

    protected $fillable = [
        'psr_pasar_id',
        'psr_sort_desc',
        'psr_long_desc',
        'created_by',
        'updated_by',
    ];
}
