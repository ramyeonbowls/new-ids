<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorClassification extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_classification';

    protected $fillable = ['gvc_vendor_class_code', 'gvc_class_desc', 'gvc_remark', 'created_by', 'updated_by'];
}
