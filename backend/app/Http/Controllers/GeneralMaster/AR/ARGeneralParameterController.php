<?php

namespace App\Http\Controllers\GeneralMaster\AR;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AR\ARGeneralParameter;

class ARGeneralParameterController extends ServerMasterController
{
    protected string $modelClass = ARGeneralParameter::class;

    protected array $searchable = ['gp_entity', 'gp_branch', 'gp_batch_source', 'gp_journal_type'];

    protected array $sortable = ['gp_entity', 'gp_branch', 'gp_batch_source', 'gp_journal_type', 'created_at'];

    protected array $uniqueKey = ['gp_entity', 'gp_branch'];

    protected array $rules = [
        'gp_region' => ['nullable', 'string', 'max:20'],
        'gp_entity' => ['required', 'string', 'max:20'],
        'gp_branch' => ['required', 'string', 'max:20'],
        'gp_division' => ['nullable', 'string', 'max:20'],
        'gp_vt_for_incentive_payment' => ['nullable', 'string', 'exists:cb_voucher_type,cb_voucher_type_id'],
        'gp_vt_for_commision_payment' => ['nullable', 'string', 'exists:cb_voucher_type,cb_voucher_type_id'],
        'gp_vt_for_um_receipt' => ['nullable', 'string', 'exists:cb_voucher_type,cb_voucher_type_id'],
        'gp_vt_for_collection_receipt' => ['nullable', 'string', 'exists:cb_voucher_type,cb_voucher_type_id'],
        'gp_batch_source' => ['nullable', 'string', 'exists:gl_batch_source_codes,bsc_batch_source'],
        'gp_journal_type' => ['nullable', 'string', 'exists:gl_journal_type_codes,jtc_journal_type'],
        'gp_max_write_off_amount' => ['nullable', 'integer', 'min:0', 'max:999999999999999999'],
        'gp_max_diff_decimal' => ['nullable', 'numeric', 'min:0', 'max:9999999999999999'],
        'gp_max_diff_flag' => ['nullable', 'string', 'in:Y,N'],
        'gp_max_pay_decimal' => ['nullable', 'numeric', 'min:0', 'max:9999999999999999'],
        'gp_max_pay_flag' => ['nullable', 'string', 'in:Y,N'],
        'gp_max_oth_decimal' => ['nullable', 'numeric', 'min:0', 'max:9999999999999999'],
        'gp_max_oth_flag' => ['nullable', 'string', 'in:Y,N'],
        'gp_ar_from_dth' => ['nullable', 'string', 'in:Y,N'],
    ];

    public function __construct()
    {
        $segments = ['major1' => 2, 'major2' => 4, 'minor' => 3, 'analisys' => 2];
        $full = [...$segments, 'division' => 2, 'department' => 2, 'filler' => 3, 'cc_code' => 10];

        $accounts = [
            'gp_ar_gl' => [...$segments, 'entity' => 20, 'branch' => 20, 'division' => 2, 'department' => 2, 'filler' => 3],
        ];
        foreach (['disc_gl', 'inc_coll', 'profit_rate', 'lost_rate', 'ar_write_gl', 'ar_clear_gl', 'ar_stamp', 'ar_other'] as $name) {
            $accounts['gp_'.$name] = [...$full, 'entity' => 2, 'branch' => 2];
        }
        $accounts['gp_ar_charges_gl'] = [...$full, 'entity' => 2, 'branch' => 10];
        foreach (['downpay', 'girorcp', 'bt', 'titipan'] as $name) {
            $accounts['gp_'.$name] = [...$segments, 'entity' => 10, 'branch' => 10];
        }

        foreach ($accounts as $prefix => $columns) {
            foreach ($columns as $column => $length) {
                $this->rules[$prefix.'_'.$column] = ['nullable', 'string', 'max:'.$length];
            }
        }

        $this->fields = array_keys($this->rules);
    }
}
