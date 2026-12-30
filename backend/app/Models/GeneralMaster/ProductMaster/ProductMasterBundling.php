<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductMasterBundling extends Model
{
    use HasUuids;

    protected $table = 'im_prd_master_bundling';

    protected $guarded = ['id'];
}
