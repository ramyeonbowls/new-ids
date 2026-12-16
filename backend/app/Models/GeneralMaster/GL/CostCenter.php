<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CostCenter extends Model
{
    use HasUuids;

    protected $table = 'gl_mst_cost_center';

    protected $fillable = [
        'msc_code', 'msc_desc', 'msc_depart', 'msc_businis_area',
        'msc_curr_id', 'msc_profit_center', 'msc_status',
        'created_by', 'updated_by',
    ];
}
