<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VendorCategory extends Model
{
    use HasUuids;

    protected $table = 'gm_vendor_category';

    protected $fillable = ['gvo_vendor_category_code', 'gvo_category_desc', 'gvo_remark', 'created_by', 'updated_by'];
}
