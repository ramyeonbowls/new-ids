<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ModelProduct extends Model
{
    use HasUuids;

    protected $table = 'im_prd_model';

    protected $fillable = [
        'ipm_model_code',
        'ipm_model_short_desc',
        'ipm_model_long_desc',
        'created_by',
        'updated_by',
    ];
}
