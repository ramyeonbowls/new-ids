<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorBank extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_bank';

    protected $fillable = ['gvm_region_id', 'gvm_entity_id', 'gvm_branch_id', 'gvm_vendor_code1', 'gvm_vendor_code2', 'gvm_index', 'gvm_bank_group', 'gvm_bank_account_no', 'gvm_bank_name', 'gvm_bank_address', 'gvm_bank_currency', 'created_by', 'updated_by'];
}
