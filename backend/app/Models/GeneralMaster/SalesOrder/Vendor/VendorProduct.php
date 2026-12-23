<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorProduct extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_product';

    protected $fillable = ['gvp_region_id', 'gvp_entity_id', 'gvp_branch_id', 'gvp_vendor_code1', 'gvp_vendor_code2', 'gvp_prd_master_code', 'gvp_prd_grade', 'gvp_prd_size', 'gvp_vendor_item_code', 'gvp_vendor_item_description', 'gvp_disc_pct', 'gvp_disc_amt', 'created_by', 'updated_by'];
}
