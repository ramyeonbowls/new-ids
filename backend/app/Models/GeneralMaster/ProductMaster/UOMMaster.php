<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class UOMMaster extends Model
{
    use HasUuids;

    protected $table = 'im_prd_measure';

    protected $fillable = [
        'pmc_uom_code', 'pmc_uom_description', 'pmc_remarks', 'pmc_unit_code',
        'created_by', 'updated_by',
    ];
}
