<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BatchSource extends Model
{
    use HasUuids;

    protected $table = 'gl_batch_source_codes';

    protected $fillable = [
        'bsc_batch_source',
        'bsc_batch_source_description',
        'bsc_password_required_flag',
        'bsc_closed_period_flag',
        'bsc_future_period',
        'bsc_allow_interface',
        'bsc_allow_void',
        'bsc_executing_password',
        'created_by',
        'updated_by',
    ];
}
