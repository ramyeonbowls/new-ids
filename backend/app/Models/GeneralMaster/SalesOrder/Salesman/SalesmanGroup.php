<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SalesmanGroup extends Model
{
    use HasUuids;

    protected $table = 'gm_spgm_grp';

    protected $fillable = ['sg_code', 'sg_desc', 'created_by', 'updated_by'];
}
