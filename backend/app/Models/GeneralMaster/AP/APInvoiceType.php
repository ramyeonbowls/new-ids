<?php

namespace App\Models\GeneralMaster\AP;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class APInvoiceType extends Model
{
    use HasUuids;

    protected $table = 'ap_invoice_type';

    protected $fillable = [
        'ait_type', 'ait_invoice_type', 'ait_ap_acc_entity_id', 'ait_ap_acc_entity_id', 'ait_description', 'ait_interface_to_gl', 'ait_edit_header_allowed',
        'ait_edit_detail_allowed', 'ait_manual_entry_allow', 'ait_ap_acc_division_id', 'ait_ap_acc_department_id',
        'ait_ap_acc_major1', 'ait_ap_acc_major2', 'ait_ap_acc_minor', 'ait_ap_acc_analisys', 'ait_ap_acc_filler', 'ait_ap_acc_line_type',
        'ait_dist_acc_division_id', 'ait_dist_acc_department_id', 'ait_dist_acc_major1', 'ait_dist_acc_major2', 'ait_dist_acc_minor', 'ait_dist_acc_analisys', 'ait_dist_acc_filler', 'ait_dist_acc_line_type',
        'ait_ppn_acc_division_id', 'ait_ppn_acc_department_id', 'ait_ppn_acc_major1', 'ait_ppn_acc_major2', 'ait_ppn_acc_minor', 'ait_ppn_acc_analisys', 'ait_ppn_acc_filler', 'ait_ap_ppn_acc_line_type',
        'ait_allow_receipt_greater', 'ait_allow_receipt_less', 'ait_ap_acc_region_id',
        'ait_disc_acc_division_id', 'ait_disc_acc_department_id', 'ait_disc_acc_major1', 'ait_disc_acc_major2', 'ait_disc_acc_minor', 'ait_disc_acc_analisys', 'ait_disc_acc_filler', 'ait_ap_disc_acc_line_type',
        'ait_oth_ppn_acc_division_id', 'ait_oth_ppn_acc_department_id', 'ait_oth_ppn_acc_major1', 'ait_oth_ppn_acc_major2', 'ait_oth_ppn_acc_minor', 'ait_oth_ppn_acc_analisys', 'ait_oth_ppn_acc_filler', 'ait_ap_oth_ppn_acc_line_type',
        'ait_var_acc_major1', 'ait_var_acc_major2', 'ait_var_acc_minor', 'ait_var_acc_analisys',
        'created_by', 'updated_by',
    ];
}
