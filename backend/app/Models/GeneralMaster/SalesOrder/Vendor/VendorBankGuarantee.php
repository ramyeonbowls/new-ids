<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorBankGuarantee extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_bank_guarantee';

    protected $fillable = ['vbg_vendor_code1', 'vbg_vendor_code2', 'vbg_bank_id', 'vbg_account_no', 'vbg_account_name', 'vbg_desc', 'vbg_guarantee_date', 'vbg_guarantee_due_date', 'vbg_guarantee_amt', 'vbg_active_flag', 'created_by', 'updated_by'];
}
