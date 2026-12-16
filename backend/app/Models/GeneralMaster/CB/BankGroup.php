<?php

namespace App\Models\GeneralMaster\CB;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BankGroup extends Model
{
    use HasUuids;

    protected $table = 'cb_bank_group';

    protected $fillable = ['bg_group_id', 'bg_group', 'bg_user_define1', 'bg_user_define2', 'created_by', 'updated_by'];
}
