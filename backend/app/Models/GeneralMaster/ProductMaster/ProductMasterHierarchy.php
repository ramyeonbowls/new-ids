<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductMasterHierarchy extends Model
{
    use HasUuids;

    protected $table = 'im_prd_master_d1';

    protected $guarded = ['id'];
}
