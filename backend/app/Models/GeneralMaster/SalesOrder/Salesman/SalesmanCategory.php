<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SalesmanCategory extends Model
{
    use HasUuids;

    protected $table = 'gm_spgm_cat';

    protected $fillable = ['sc_code', 'sc_desc', 'created_by', 'updated_by'];
}
