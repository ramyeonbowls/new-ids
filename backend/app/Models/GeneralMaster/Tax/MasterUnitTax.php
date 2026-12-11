<?php

namespace App\Models\GeneralMaster\Tax;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MasterUnitTax extends Model
{
    use HasUuids;

    protected $table = 'gm_unit_tax';

    protected $fillable = [
        'gmut_unit_code',
        'gmut_unit_desc',
        'created_by',
        'updated_by',
    ];
}
