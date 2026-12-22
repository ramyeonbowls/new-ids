<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SalesmanProductLine extends Model
{
    use HasUuids;

    protected $table = 'so_sld_prdline';

    protected $fillable = [
        'ssp_salesman_id',
        'ssp_spgm_group',
        'ssp_product_line',
        'ssp_baris_no',
        'ssp_min_value',
        'ssp_user_id',
        'koderegion',
        'kodeentity',
        'kodebranch',
        'created_by',
        'updated_by',
    ];
}
