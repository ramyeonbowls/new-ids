<?php

namespace App\Models\GeneralMaster\CB;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class VoucherType extends Model
{
    use HasUuids;

    protected $table = 'cb_voucher_type';

    protected $fillable = ['cb_voucher_type_id', 'cb_description', 'cb_txn_type', 'cb_allow_manual_txn_entry', 'cb_ap_pay', 'cb_ar_receipt', 'created_by', 'updated_by'];
}
