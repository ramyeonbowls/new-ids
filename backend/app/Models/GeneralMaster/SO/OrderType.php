<?php

namespace App\Models\GeneralMaster\SO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class OrderType extends Model
{
    use HasUuids;

    protected $table = 'so_order_type';

    protected $fillable = [
        'ot_order_type', 'ot_desc', 'ot_transaction_type', 'ot_edit_price_allowed', 'ot_edit_date_allowed',
        'ot_order_allowed', 'ot_sales_flaq', 'ot_edit_after_release_allowed', 'ot_default_price_list',
        'ot_non_inventory_txn_type', 'ot_inventory_txn_sls_type', 'ot_inventory_txn_sls_cancel_type',
        'ot_inventory_txn_pod_type', 'ot_bonus_txn_type', 'ot_invoice_type', 'ot_return_type',
        'ot_process_req', 'ot_sumordr_flag', 'ot_ship_flag', 'ot_pod_flag', 'ot_inv_flag',
        'ot_type_opr_sld', 'ot_oth_type_opr_sld', 'ot_counter_cust', 'ot_partial_shipment_allowed',
        'ot_appr_flag', 'ot_with_inv_ref', 'ot_coll_all_inv', 'ot_rn_fnfp', 'ot_ship_cancel_flag',
        'ot_pod_cancel_flag', 'ot_inv_cancel_flag', 'ot_req_delivery_day', 'ot_pod_date_type',
        'created_by', 'updated_by',
    ];
}
