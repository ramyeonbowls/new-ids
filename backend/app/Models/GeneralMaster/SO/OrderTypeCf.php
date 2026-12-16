<?php

namespace App\Models\GeneralMaster\SO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class OrderTypeCf extends Model
{
    use HasUuids;

    protected $table = 'so_order_type_cf';

    protected $fillable = [
        'otc_order_type', 'otc_cust_type', 'otc_cust_level', 'otc_flag_appr',
        'otc_flag_ship', 'otc_flag_pod', 'otc_flag_invoice', 'created_by', 'updated_by',
    ];
}
