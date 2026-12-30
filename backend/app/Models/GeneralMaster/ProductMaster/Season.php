<?php

namespace App\Models\GeneralMaster\ProductMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Season extends Model
{
    use HasUuids;

    protected $table = 'im_prd_season';

    protected $fillable = [
        'ipn_season_code',
        'ipn_season_short_desc',
        'ipn_season_long_desc',
        'created_by',
        'updated_by',
    ];
}
