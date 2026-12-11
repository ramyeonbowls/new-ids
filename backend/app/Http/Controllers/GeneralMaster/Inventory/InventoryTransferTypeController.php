<?php

namespace App\Http\Controllers\GeneralMaster\Inventory;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\Inventory\InventoryTransferType;

class InventoryTransferTypeController extends ServerMasterController
{
    protected string $modelClass = InventoryTransferType::class;

    protected array $fields = ['itt_transfer_txn_type_code', 'itt_transfer_txn_type_description', 'itt_approval_flag', 'itt_ontime_issued', 'itt_txn_type_out_from_org_wh', 'itt_txn_type_pod_from_dest_wh', 'itt_txn_type_in_to_dest_wh', 'itt_txn_type_cancel', 'itt_txn_type_cancel_pod', 'itt_trans_antar_br', 'itt_wh_from', 'itt_wh_to', 'itt_ship_flag', 'itt_pod_flag', 'itt_appr_emp_type', 'itt_appr_email_br_from_flag', 'itt_appr_email_br_to_flag', 'itt_minimum_trans_flag'];

    protected array $searchable = ['itt_transfer_txn_type_code', 'itt_transfer_txn_type_description', 'itt_approval_flag', 'itt_ontime_issued', 'itt_txn_type_out_from_org_wh', 'itt_txn_type_pod_from_dest_wh', 'itt_txn_type_in_to_dest_wh', 'itt_txn_type_cancel', 'itt_txn_type_cancel_pod', 'itt_trans_antar_br', 'itt_wh_from', 'itt_wh_to', 'itt_ship_flag', 'itt_pod_flag', 'itt_appr_emp_type', 'itt_appr_email_br_from_flag', 'itt_appr_email_br_to_flag', 'itt_minimum_trans_flag'];

    protected array $sortable = ['itt_transfer_txn_type_code', 'itt_transfer_txn_type_description', 'itt_approval_flag', 'itt_ontime_issued', 'itt_txn_type_out_from_org_wh', 'itt_txn_type_pod_from_dest_wh', 'itt_txn_type_in_to_dest_wh', 'itt_txn_type_cancel', 'itt_txn_type_cancel_pod', 'itt_trans_antar_br', 'itt_wh_from', 'itt_wh_to', 'itt_ship_flag', 'itt_pod_flag', 'itt_appr_emp_type', 'itt_appr_email_br_from_flag', 'itt_appr_email_br_to_flag', 'itt_minimum_trans_flag', 'created_at'];

    protected array $uniqueKey = ['itt_transfer_txn_type_code'];

    protected array $rules = [
        'itt_transfer_txn_type_code' => ['required', 'string', 'max:5'],
        'itt_transfer_txn_type_description' => ['nullable', 'string', 'max:100'],
        'itt_approval_flag' => ['nullable', 'string', 'max:1'],
        'itt_ontime_issued' => ['nullable', 'string', 'max:1'],
        'itt_txn_type_out_from_org_wh' => ['required', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'itt_txn_type_pod_from_dest_wh' => ['required', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'itt_txn_type_in_to_dest_wh' => ['required', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'itt_txn_type_cancel' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'itt_txn_type_cancel_pod' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'itt_trans_antar_br' => ['nullable', 'string', 'max:1'],
        'itt_wh_from' => ['nullable', 'string', 'max:7'],
        'itt_wh_to' => ['nullable', 'string', 'max:7'],
        'itt_ship_flag' => ['nullable', 'string', 'max:1'],
        'itt_pod_flag' => ['nullable', 'string', 'max:1'],
        'itt_appr_emp_type' => ['nullable', 'string', 'max:5', 'exists:gm_employee_level,et_emp_type'],
        'itt_appr_email_br_from_flag' => ['nullable', 'string', 'max:1'],
        'itt_appr_email_br_to_flag' => ['nullable', 'string', 'max:1'],
        'itt_minimum_trans_flag' => ['nullable', 'string', 'max:1'],
    ];
}
