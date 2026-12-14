<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MasterCOA extends Model
{
    use HasUuids;

    protected $table = 'gl_account_description';

    protected $fillable = [
        'ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys', 'ad_name_key', 'ad_description', 'ad_status',
        'ad_account_type', 'ad_usage', 'ad_eliminated', 'ad_tax_code', 'ad_cost_center_flag', 'ad_cost_center_code',
        'ad_gl_group_interface_flag', 'ad_saldo_normal', 'ad_manual_entry', 'ad_grp_rpt',
        'coa_cct', 'coa_dtl', 'coa_ea', 'coa_gli', 'coa_manualtxn', 'created_by', 'updated_by',
    ];
}
