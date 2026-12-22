<?php

namespace App\Models\GeneralMaster\SalesOrder\Salesman;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SalesmanMaster extends Model
{
    use HasUuids;

    protected $table = 'gm_spgm_master';

    protected $fillable = [
        'gms_region',
        'gms_entity',
        'gms_branch',
        'gms_employee',
        'gms_salesman_id',
        'gms_salesman_name',
        'gms_salesman_long_name',
        'gms_upper_level',
        'gms_group',
        'gms_category',
        'gms_operation_type',
        'gms_txn_date',
        'gms_wh_loc1',
        'gms_wh_loc2',
        'gms_active_flag',
        'gms_sfa',
        'gms_pass',
        'gms_siklus',
        'gms_salesman_area',
        'gms_license_plate',
        'gms_license_type',
        'gms_license_id',
        'gms_license_start',
        'gms_license_end',
        'gms_work_time',
        'gms_zona_id',
        'gms_notif_flag',
        'gms_non_route_flag',
        'created_by',
        'updated_by',
    ];

    public function areas(): HasMany
    {
        return $this->hasMany(SalesmanArea::class, 'sa_salesman_id', 'gms_salesman_id')
            ->where('sa_region', $this->gms_region)
            ->where('sa_entity', $this->gms_entity)
            ->where('sa_branch', $this->gms_branch);
    }

    public function productLines(): HasMany
    {
        return $this->hasMany(SalesmanProductLine::class, 'ssp_salesman_id', 'gms_salesman_id')
            ->where('koderegion', $this->gms_region)
            ->where('kodeentity', $this->gms_entity)
            ->where('kodebranch', $this->gms_branch);
    }
}
