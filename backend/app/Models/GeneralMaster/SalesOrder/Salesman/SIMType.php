<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SIMType extends Model
{
    use HasUuids;

    protected $table = 'gm_spgm_sim_type';

    protected $fillable = ['sim_type', 'sim_desc', 'created_by', 'updated_by'];
}
