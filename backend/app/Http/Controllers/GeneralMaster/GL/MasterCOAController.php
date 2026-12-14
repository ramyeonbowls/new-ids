<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\MasterCOA;

class MasterCOAController extends ServerMasterController
{
    protected string $modelClass = MasterCOA::class;

    protected array $fields = [
        'ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys', 'ad_name_key', 'ad_description', 'ad_status',
        'ad_account_type', 'ad_usage', 'ad_eliminated', 'ad_tax_code', 'ad_cost_center_flag', 'ad_cost_center_code',
        'ad_gl_group_interface_flag', 'ad_saldo_normal', 'ad_manual_entry', 'ad_grp_rpt', 'coa_cct', 'coa_dtl', 'coa_ea', 'coa_gli', 'coa_manualtxn',
    ];

    protected array $searchable = [
        'ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys', 'ad_name_key', 'ad_description', 'ad_account_type', 'ad_usage', 'ad_tax_code', 'ad_cost_center_code', 'ad_grp_rpt', 'coa_cct', 'coa_dtl', 'coa_ea', 'coa_gli', 'coa_manualtxn',
    ];

    protected array $sortable = [
        'ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys', 'ad_name_key', 'ad_description', 'ad_account_type', 'ad_saldo_normal', 'ad_grp_rpt', 'created_at',
    ];

    protected array $uniqueKey = ['ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys'];

    protected array $rules = [
        'ad_major1' => ['required', 'string', 'max:2'],
        'ad_major2' => ['required', 'string', 'max:4'],
        'ad_minor' => ['required', 'string', 'max:3'],
        'ad_analisys' => ['required', 'string', 'max:2'],
        'ad_name_key' => ['nullable', 'string', 'max:100'],
        'ad_description' => ['nullable', 'string', 'max:200'],
        'ad_status' => ['nullable', 'string', 'max:1'],
        'ad_account_type' => ['nullable', 'string', 'max:3', 'exists:gl_account_type_codes,at_account_type'],
        'ad_usage' => ['nullable', 'string', 'max:3', 'exists:gl_system_usage_codes,jtc_system_usage'],
        'ad_eliminated' => ['nullable', 'string', 'max:1'],
        'ad_tax_code' => ['nullable', 'string', 'max:5', 'exists:gs_tax,gt_tax_id'],
        'ad_cost_center_flag' => ['nullable', 'string', 'max:1'],
        'ad_cost_center_code' => ['nullable', 'string', 'max:10'],
        'ad_gl_group_interface_flag' => ['nullable', 'string', 'max:1'],
        'ad_saldo_normal' => ['required', 'string', 'in:D,C'],
        'ad_manual_entry' => ['nullable', 'string', 'in:Y,N'],
        'ad_grp_rpt' => ['nullable', 'string', 'in:BS,IS'],
        'coa_cct' => ['nullable', 'string', 'in:Y,N'],
        'coa_dtl' => ['nullable', 'string', 'in:Y,N'],
        'coa_ea' => ['nullable', 'string', 'in:Y,N'],
        'coa_gli' => ['nullable', 'string', 'in:Y,N'],
        'coa_manualtxn' => ['nullable', 'string', 'in:Y,N'],
    ];
}
