<?php

namespace App\Models\GeneralMaster\AR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ARPaymentDetail extends Model
{
    use HasUuids;

    protected $table = 'gm_ar_payment_d';

    protected $fillable = ['pay_id', 'filter_id', 'type', 'title', 'input_id', 'seq', 'required', 'show', 'readonly', 'search', 'parameter_1', 'parameter_2', 'parameter_3', 'created_by', 'updated_by'];
}
