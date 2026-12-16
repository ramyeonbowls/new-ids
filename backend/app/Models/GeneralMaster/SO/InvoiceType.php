<?php

namespace App\Models\GeneralMaster\SO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class InvoiceType extends Model
{
    use HasUuids;

    protected $table = 'so_invoice_type';

    protected $fillable = [
        'sit_region', 'sit_entity', 'sit_branch', 'sit_division', 'sit_departement',
        'sit_group_inv', 'sit_invoice_type', 'sit_invoice_type_description', 'sit_line_type',
        'sit_interface_to_gl', 'sit_edit_header_allowed', 'sit_edit_detail_allowed',
        'sit_manual_entry_allowed', 'sit_interface_ar', 'sit_ar_account_type',
        'sit_ar_account_major1', 'sit_ar_account_major2', 'sit_ar_account_minor', 'sit_ar_account_analisys', 'sit_ar_account_filler',
        'sit_gross_sal_ret_type', 'sit_gross_sal_ret_acc_major1', 'sit_gross_sal_ret_acc_major2', 'sit_gross_sal_ret_acc_minor', 'sit_gross_sal_ret_acc_analisys', 'sit_gross_sal_ret_acc_filler', 'sit_gross_sal_ret_cost_center',
        'sit_disc_cash_type', 'sit_disc_cash_acc_major1', 'sit_disc_cash_acc_major2', 'sit_disc_cash_acc_minor', 'sit_disc_cash_acc_analisys', 'sit_disc_cash_acc_filler', 'sit_disc_cash_cost_center',
        'sit_disc_distributor_type', 'sit_disc_distributor_acc_major1', 'sit_disc_distributor_acc_major2', 'sit_disc_distributor_acc_minor', 'sit_disc_distributor_acc_analisys', 'sit_disc_distributor_acc_filler', 'sit_disc_distributor_cost_center',
        'sit_disc2_type', 'sit_disc2_acc_major1', 'sit_disc2_acc_major2', 'sit_disc2_acc_minor', 'sit_disc2_acc_analisys', 'sit_disc2_acc_filler', 'sit_disc2_cost_center',
        'sit_promo_line_type', 'sit_promo_line_acc_major1', 'sit_promo_line_acc_major2', 'sit_promo_line_acc_minor', 'sit_promo_line_acc_analisys', 'sit_promo_line_acc_filler', 'sit_promo_line_cost_center',
        'sit_ppn_tax_type', 'sit_ppn_tax_acc_major1', 'sit_ppn_tax_acc_major2', 'sit_ppn_tax_acc_minor', 'sit_ppn_tax_acc_analisys', 'sit_ppn_tax_acc_filler',
        'sit_cogs_type', 'sit_cogs_acc_major1', 'sit_cogs_acc_major2', 'sit_cogs_acc_minor', 'sit_cogs_acc_analisys', 'sit_cogs_acc_filler', 'sit_cogs_cost_center',
        'sit_inv_intransit_type', 'sit_inv_intransit_acc_major1', 'sit_inv_intransit_acc_major2', 'sit_inv_intransit_acc_minor', 'sit_inv_intransit_acc_analisys', 'sit_inv_intransit_acc_filler',
        'sit_credit_card_type', 'sit_credit_card_acc_major1', 'sit_credit_card_acc_major2', 'sit_credit_card_acc_minor', 'sit_credit_card_acc_analisys', 'sit_credit_card_acc_filler', 'sit_credit_card_cost_center',
        'sit_delivery_charge_type', 'sit_delivery_charge_acc_major1', 'sit_delivery_charge_acc_major2', 'sit_delivery_charge_acc_minor', 'sit_delivery_charge_acc_analisys', 'sit_delivery_charge_acc_filler', 'sit_delivery_charge_cost_center',
        'sit_materai_charge_type', 'sit_materai_charge_acc_major1', 'sit_materai_charge_acc_major2', 'sit_materai_charge_acc_minor', 'sit_materai_charge_acc_analisys', 'sit_materai_charge_acc_filler', 'sit_materai_charge_cost_center',
        'sit_others_charge_type', 'sit_others_charge_acc_major1', 'sit_others_charge_acc_major2', 'sit_others_charge_acc_minor', 'sit_others_charge_acc_analisys', 'sit_others_charge_acc_filler', 'sit_others_charge_cost_center',
        'sit_udf_type', 'sit_udf_acc_major1', 'sit_udf_acc_major2', 'sit_udf_acc_minor', 'sit_udf_acc_analisys', 'sit_udf_acc_filler', 'sit_udf_cost_center',
        'sit_user_define1', 'sit_user_define2', 'created_by', 'updated_by',
    ];
}
