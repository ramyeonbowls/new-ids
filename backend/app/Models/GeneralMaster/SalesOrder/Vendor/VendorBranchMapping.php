<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorBranchMapping extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_maptobr';

    protected $fillable = [
        'gvb_vendor_code1',
        'gvb_vendor_code2',
        'gvb_regioncode',
        'gvb_entitycode',
        'gvb_branchcode',
        'created_by',
        'updated_by',
    ];
}
