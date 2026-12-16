<?php

namespace App\Models\GeneralMaster\CB;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BankType extends Model
{
    use HasUuids;

    protected $table = 'cb_bank_type';

    protected $fillable = ['bt_bank_type_id', 'bt_bank_type', 'bt_allow_manual_txn_entry', 'bt_allow_ap', 'bt_allow_ar', 'bt_pref_in', 'bt_pref_out', 'created_by', 'updated_by'];
}
