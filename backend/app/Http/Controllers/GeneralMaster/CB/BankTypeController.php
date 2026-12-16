<?php

namespace App\Http\Controllers\GeneralMaster\CB;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\CB\BankType;

class BankTypeController extends ServerMasterController
{
    protected string $modelClass = BankType::class;

    protected array $fields = ['bt_bank_type_id', 'bt_bank_type', 'bt_allow_manual_txn_entry', 'bt_allow_ap', 'bt_allow_ar', 'bt_pref_in', 'bt_pref_out'];

    protected array $searchable = ['bt_bank_type_id', 'bt_bank_type', 'bt_allow_manual_txn_entry', 'bt_allow_ap', 'bt_allow_ar', 'bt_pref_in', 'bt_pref_out'];

    protected array $sortable = ['bt_bank_type_id', 'bt_bank_type', 'bt_allow_manual_txn_entry', 'bt_allow_ap', 'bt_allow_ar', 'created_at'];

    protected array $uniqueKey = ['bt_bank_type_id'];

    protected array $rules = [
        'bt_bank_type_id' => ['required', 'string', 'max:7'],
        'bt_bank_type' => ['nullable', 'string', 'max:50'],
        'bt_allow_manual_txn_entry' => ['nullable', 'string', 'max:1', 'in:Y,N'],
        'bt_allow_ap' => ['nullable', 'string', 'max:1', 'in:Y,N'],
        'bt_allow_ar' => ['nullable', 'string', 'max:1', 'in:Y,N'],
        'bt_pref_in' => ['nullable', 'string', 'max:3'],
        'bt_pref_out' => ['nullable', 'string', 'max:3'],
    ];
}
