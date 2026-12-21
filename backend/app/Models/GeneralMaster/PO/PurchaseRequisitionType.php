<?php

namespace App\Models\GeneralMaster\PO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PurchaseRequisitionType extends Model
{
    use HasUuids;

    protected $table = 'po_pr_type';

    protected $fillable = [
        'prt_id', 'prt_desc', 'prt_top', 'prt_disc_onpay', 'prt_purchase_type',
        'prt_edit_greater', 'prt_edit_less', 'prt_duedate_appr', 'prt_flag_reason',
        'prt_flag_soref', 'prt_flag_uom', 'prt_flag_product', 'prt_flag_generate',
        'prt_prref', 'prt_br_pr', 'prt_prd_pod', 'prt_interface_to_po',
        'prt_po_no_based_on_pr_branch', 'prt_pr_uom', 'created_by', 'updated_by',
    ];
}
