<?php

namespace App\Models\GeneralMaster\CB;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Currency extends Model
{
    use HasUuids;

    protected $table = 'gm_currency';

    protected $fillable = ['cc_currency_code', 'cc_currency_desc', 'cc_currency_type', 'cc_upp_rate_to_home', 'cc_mdl_rate_to_home', 'cc_low_rate_to_home', 'cc_remarks', 'created_by', 'updated_by'];
}
