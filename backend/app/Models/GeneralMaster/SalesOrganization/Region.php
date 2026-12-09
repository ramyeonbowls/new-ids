<?php

namespace App\Models\GeneralMaster\SalesOrganization;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Region extends Model
{
    use HasUuids;

    protected $table = 'gm_org_region';

    protected $fillable = [
        'rg_region_code',
        'rg_region_desc',
        'rg_region_short',
        'rg_pin',
        'created_by',
        'updated_by',
    ];
}
