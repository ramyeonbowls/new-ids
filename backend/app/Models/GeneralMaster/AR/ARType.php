<?php

namespace App\Models\GeneralMaster\AR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ARType extends Model
{
    use HasUuids;

    protected $table = 'gm_ar_type';

    protected $fillable = [
        'ar_type_code',
        'ar_type_desc',
        'created_by',
        'updated_by',
    ];
}
