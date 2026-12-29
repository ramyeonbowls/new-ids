<?php

namespace App\Models\GeneralMaster\AR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ARPaymentTemplate extends Model
{
    use HasUuids;

    protected $table = 'gm_ar_payment';

    protected $fillable = ['filter_id', 'type', 'title', 'input_id', 'seq', 'required', 'show', 'readonly', 'search', 'parameter_1', 'parameter_2', 'created_by', 'updated_by'];
}
