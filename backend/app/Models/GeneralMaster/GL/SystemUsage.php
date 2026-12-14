<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SystemUsage extends Model
{
    use HasUuids;

    protected $table = 'gl_system_usage_codes';

    protected $fillable = [
        'jtc_system_usage',
        'jtc_system_usage_description',
        'created_by',
        'updated_by',
    ];
}
