<?php

namespace App\Models\GeneralMaster\AR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ARGeneralParameter extends Model
{
    use HasUuids;

    protected $table = 'ar_general_parameter';

    protected $guarded = ['id'];
}
