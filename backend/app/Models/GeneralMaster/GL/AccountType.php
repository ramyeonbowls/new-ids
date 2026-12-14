<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AccountType extends Model
{
    use HasUuids;

    protected $table = 'gl_account_type_codes';

    protected $fillable = [
        'at_account_type',
        'at_account_type_description',
        'at_retained_earning_flag',
        'at_balance_forward_flag',
        'created_by',
        'updated_by',
    ];
}
