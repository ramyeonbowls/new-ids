<?php

namespace App\Http\Controllers\GeneralMaster\CB;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\CB\VoucherType;

class VoucherTypeController extends ServerMasterController
{
    protected string $modelClass = VoucherType::class;

    protected array $fields = ['cb_voucher_type_id', 'cb_description', 'cb_txn_type', 'cb_allow_manual_txn_entry', 'cb_ap_pay', 'cb_ar_receipt'];

    protected array $searchable = ['cb_voucher_type_id', 'cb_description', 'cb_txn_type', 'cb_allow_manual_txn_entry', 'cb_ap_pay', 'cb_ar_receipt'];

    protected array $sortable = ['cb_voucher_type_id', 'cb_description', 'cb_txn_type', 'cb_allow_manual_txn_entry', 'cb_ap_pay', 'cb_ar_receipt', 'created_at'];

    protected array $uniqueKey = ['cb_voucher_type_id'];

    protected array $rules = [
        'cb_voucher_type_id' => ['required', 'string', 'max:7'],
        'cb_description' => ['nullable', 'string', 'max:50'],
        'cb_txn_type' => ['nullable', 'string', 'max:1', 'in:R,P,V,M'],
        'cb_allow_manual_txn_entry' => ['nullable', 'string', 'max:1', 'in:Y,N'],
        'cb_ap_pay' => ['nullable', 'string', 'max:1', 'in:Y,N'],
        'cb_ar_receipt' => ['nullable', 'string', 'max:1', 'in:Y,N'],
    ];
}
