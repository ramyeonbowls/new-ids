<?php

namespace App\Models\GeneralMaster\PO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class POReturnType extends Model
{
    use HasUuids;

    protected $table = 'po_po_return_type';

    protected $fillable = ['po_prt_po_type_code', 'po_prt_description', 'po_prt_status_key', 'po_prt_allow_sales_order', 'po_prt_allow_recommended_stock', 'po_prt_allow_purchase_requisition', 'po_prt_allow_account_payable_interface', 'po_prt_allow_budget_control', 'po_prt_type_general', 'po_prt_type_inventory', 'po_prt_type_non_inventory', 'po_prt_type_fixed_assets', 'po_prt_type_sundry', 'po_prt_type_fob', 'po_prt_type_sfob', 'po_prt_type_cmt', 'po_prt_type_own_factory', 'po_prt_linetype_inventory', 'po_prt_linetype_non_inventory', 'po_prt_linetype_fixed_assets', 'po_prt_linetype_sundry', 'po_prt_linetype_message', 'po_prt_prompt_confirming_po', 'po_prt_prompt_ship_via', 'po_prt_prompt_exim_charge', 'po_prt_prompt_term_payment', 'po_prt_prompt_reference_text', 'po_prt_prompt_buyer', 'po_prt_prompt_promise_delivery_date', 'po_prt_prompt_request_delivery_date', 'po_prt_prompt_tax', 'po_prt_prompt_project', 'po_prt_prompt_requestor', 'po_prt_create_firm_order', 'po_prt_use_request_shipto', 'po_prt_direct_order', 'po_prt_override_discount', 'po_prt_transfer_po', 'po_prt_add_transfer_so', 'po_prt_po_to_pa', 'po_prt_edi_po', 'po_prt_po_txn_for_sundry', 'po_prt_po_txn_for_non_inventory', 'po_prt_inv_txn_code', 'po_prt_recommended_stock_txn_code', 'po_prt_sales_order_txn_code', 'po_prt_purchase_requisition_txn_code', 'po_prt_purchase_requisition_non_inventory', 'po_prt_fixed_assets_txn_code', 'po_prt_quality_control_txn_code', 'po_prt_wh_loc_code', 'po_prt_cancel_code', 'po_prt_ap_invoice_type', 'po_prt_allow_edit_disc', 'po_prt_backdate_inmonth', 'created_by', 'updated_by'];
}
