<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ShippingZone extends Model
{
    use HasUuids;

    protected $table = 'gm_zone_master';

    protected $fillable = ['zm_region', 'zm_entity', 'zm_branch', 'zm_zone_id', 'zm_zone_desc', 'created_by', 'updated_by'];
}
