<?php

namespace App\Models\GeneralMaster\PO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrderType extends Model
{
    use HasUuids;

    protected $table = 'po_gen_param';

    protected $fillable = [
        'po_pt_po_type_code', 'po_pt_description', 'po_pt_allow_account_payable_interface',
        'po_pt_type_by_order', 'po_pt_ap_invoice_type', 'po_pt_inv_txn_code',
        'po_pt_cancel_inv_txn_code', 'po_pt_allow_edit_disc', 'created_by', 'updated_by',
    ];
}
