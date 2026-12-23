<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VendorMaster extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_master';

    protected $fillable = ['gvm_region_id', 'gvm_entity_id', 'gvm_branch_id', 'gvm_vendor_code1', 'gvm_vendor_code2', 'gvm_vendor_namekey', 'gvm_vendor_short_desc', 'gvm_vendor_name', 'gvm_vendor_address1', 'gvm_vendor_address2', 'gvm_vendor_address3', 'gvm_city', 'gvm_zip_code', 'gvm_country', 'gvm_phone', 'gvm_fax', 'gvm_email', 'gvm_contact_person', 'gvm_languange', 'gvm_category_code', 'gvm_classification_code', 'gvm_vendor_type', 'gvm_buyer_code', 'gvm_ship_via', 'gvm_terms_code', 'gvm_hold_payment', 'gvm_pay_to_vendor_code1', 'gvm_pay_to_vendor_code2', 'gvm_buy_pay_code', 'gvm_bank_code', 'gvm_fob', 'gvm_payment_method', 'gvm_currency', 'gvm_remark', 'gvm_vendor_status', 'gvm_class', 'gvm_tax_id', 'gvm_disc_pct', 'gvm_disc_amount', 'gvm_lead_time', 'gvm_no_tipe_pjk', 'gvm_tax_number', 'gvm_po_type', 'gvm_po_retur_type_good', 'gvm_po_retur_type_hold', 'gvm_po_retur_type_bad', 'gvm_return_term', 'gvm_dmg_allow', 'gvm_claim_promo', 'gvm_oth_tax_code', 'gvm_target_doi', 'gvm_standard_doi', 'gvm_tax_name', 'gvm_tax_address1', 'gvm_tax_address2', 'gvm_tax_address3', 'gvm_tax_address4', 'gvm_tax_zip_code', 'gvm_tax_city', 'gvm_tax_proviency', 'gvm_tax_country', 'gvm_tax_phone', 'gvm_tax_fax', 'gvm_no_pkp', 'gvm_tgl_pkp', 'gvm_tax_email', 'gvm_contract_due_fr', 'gvm_contract_due_to', 'gvm_bank_gurantee_date', 'gvm_val_gurantee', 'gvm_one_active_pr', 'gvm_dnp_base_disc', 'gvm_credit_limit_flag', 'gvm_credit_limit_amt', 'gvm_credit_limit_use', 'gvm_credit_limit_outstanding', 'created_by', 'updated_by'];

    public function banks(): HasMany
    {
        return $this->hasMany(VendorBank::class, 'gvm_vendor_code1', 'gvm_vendor_code1');
    }

    public function products(): HasMany
    {
        return $this->hasMany(VendorProduct::class, 'gvp_vendor_code1', 'gvm_vendor_code1');
    }

    public function guarantees(): HasMany
    {
        return $this->hasMany(VendorBankGuarantee::class, 'vbg_vendor_code1', 'gvm_vendor_code1');
    }
}
