<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SalesmanArea extends Model
{
    use HasUuids;

    protected $table = 'gm_spgm_area';

    protected $fillable = [
        'sa_region',
        'sa_entity',
        'sa_branch',
        'sa_salesman_id',
        'sa_area_id',
        'created_by',
        'updated_by',
    ];
}
