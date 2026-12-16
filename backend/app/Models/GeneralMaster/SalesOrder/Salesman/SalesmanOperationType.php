<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SalesmanOperationType extends Model
{
    use HasUuids;

    protected $table = 'gm_spgm_opt_type';

    protected $fillable = ['sopt_code', 'sopt_desc', 'created_by', 'updated_by'];
}
