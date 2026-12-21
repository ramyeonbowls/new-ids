<?php

namespace App\Http\Controllers\GeneralMaster\PO;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\PO\PurchaseRequisitionType;

class PurchaseRequisitionTypeController extends ServerMasterController
{
    protected string $modelClass = PurchaseRequisitionType::class;

    protected array $fields = [
        'prt_id', 'prt_desc', 'prt_purchase_type', 'prt_top', 'prt_disc_onpay',
        'prt_edit_greater', 'prt_edit_less', 'prt_duedate_appr', 'prt_flag_reason',
        'prt_flag_soref', 'prt_flag_uom', 'prt_flag_product', 'prt_flag_generate',
        'prt_prref', 'prt_br_pr', 'prt_prd_pod', 'prt_interface_to_po',
        'prt_po_no_based_on_pr_branch', 'prt_pr_uom',
    ];

    protected array $searchable = ['prt_id', 'prt_desc', 'prt_purchase_type', 'prt_top'];

    protected array $sortable = ['prt_id', 'prt_desc', 'prt_purchase_type', 'prt_top', 'prt_duedate_appr', 'created_at'];

    protected array $uniqueKey = ['prt_id'];

    protected array $rules = [
        'prt_id' => ['required', 'string', 'max:10'],
        'prt_desc' => ['required', 'string', 'max:50'],
        'prt_purchase_type' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_top' => ['nullable', 'string', 'size:1'],
        'prt_disc_onpay' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_edit_greater' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_edit_less' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_duedate_appr' => ['nullable', 'integer', 'min:0'],
        'prt_flag_reason' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_flag_soref' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_flag_uom' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_flag_product' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_flag_generate' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_prref' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_br_pr' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_prd_pod' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_interface_to_po' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_po_no_based_on_pr_branch' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'prt_pr_uom' => ['nullable', 'string', 'size:1', 'in:1,2,3,4,5'],
    ];
}
