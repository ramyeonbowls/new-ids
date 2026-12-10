<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorType extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_type';

    protected $fillable = ['gvt_vendor_type_code', 'gvt_type_desc', 'created_by', 'updated_by'];
}
