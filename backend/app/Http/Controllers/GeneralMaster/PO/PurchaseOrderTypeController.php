<?php

namespace App\Http\Controllers\GeneralMaster\PO;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\PO\PurchaseOrderType;

class PurchaseOrderTypeController extends ServerMasterController
{
    protected string $modelClass = PurchaseOrderType::class;

    protected array $fields = [
        'po_pt_po_type_code', 'po_pt_description', 'po_pt_type_by_order',
        'po_pt_allow_account_payable_interface', 'po_pt_ap_invoice_type',
        'po_pt_inv_txn_code', 'po_pt_cancel_inv_txn_code', 'po_pt_allow_edit_disc',
    ];

    protected array $searchable = [
        'po_pt_po_type_code', 'po_pt_description', 'po_pt_ap_invoice_type',
        'po_pt_inv_txn_code', 'po_pt_cancel_inv_txn_code',
    ];

    protected array $sortable = [
        'po_pt_po_type_code', 'po_pt_description', 'po_pt_type_by_order',
        'po_pt_allow_account_payable_interface', 'po_pt_ap_invoice_type',
        'po_pt_inv_txn_code', 'po_pt_cancel_inv_txn_code', 'po_pt_allow_edit_disc', 'created_at',
    ];

    protected array $uniqueKey = ['po_pt_po_type_code'];

    protected array $rules = [
        'po_pt_po_type_code' => ['required', 'string', 'max:5'],
        'po_pt_description' => ['nullable', 'string', 'max:30'],
        'po_pt_type_by_order' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'po_pt_allow_account_payable_interface' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'po_pt_ap_invoice_type' => ['nullable', 'string', 'max:5', 'exists:ap_invoice_type,ait_invoice_type'],
        'po_pt_inv_txn_code' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'po_pt_cancel_inv_txn_code' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'po_pt_allow_edit_disc' => ['nullable', 'string', 'size:1', 'in:Y,N'],
    ];
}
