<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ProductMaster extends Model
{
    use HasUuids;

    protected $table = 'im_prd_master';

    /** Every column is filled from validated data only. */
    protected $guarded = ['id'];
}
