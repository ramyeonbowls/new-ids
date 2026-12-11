<?php

namespace App\Models\GeneralMaster\Inventory;

use App\Models\GeneralMaster\SalesOrder\Employee\EmployeeLevel;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryTransferType extends Model
{
    use HasUuids;

    protected $table = 'im_transfer_type';

    protected $fillable = [
        'itt_transfer_txn_type_code',
        'itt_transfer_txn_type_description',
        'itt_approval_flag',
        'itt_ontime_issued',
        'itt_txn_type_out_from_org_wh',
        'itt_txn_type_pod_from_dest_wh',
        'itt_txn_type_in_to_dest_wh',
        'itt_txn_type_cancel',
        'itt_txn_type_cancel_pod',
        'itt_trans_antar_br',
        'itt_wh_from',
        'itt_wh_to',
        'itt_ship_flag',
        'itt_pod_flag',
        'itt_appr_emp_type',
        'itt_appr_email_br_from_flag',
        'itt_appr_email_br_to_flag',
        'itt_minimum_trans_flag',
        'created_by',
        'updated_by',
    ];

    public function outFromOriginStockType(): BelongsTo
    {
        return $this->belongsTo(InventoryTransactionType::class, 'itt_txn_type_out_from_org_wh', 'tt_txn_type_code');
    }

    public function podDestinationStockType(): BelongsTo
    {
        return $this->belongsTo(InventoryTransactionType::class, 'itt_txn_type_pod_from_dest_wh', 'tt_txn_type_code');
    }

    public function inToDestinationStockType(): BelongsTo
    {
        return $this->belongsTo(InventoryTransactionType::class, 'itt_txn_type_in_to_dest_wh', 'tt_txn_type_code');
    }

    public function cancelStockType(): BelongsTo
    {
        return $this->belongsTo(InventoryTransactionType::class, 'itt_txn_type_cancel', 'tt_txn_type_code');
    }

    public function cancelPodStockType(): BelongsTo
    {
        return $this->belongsTo(InventoryTransactionType::class, 'itt_txn_type_cancel_pod', 'tt_txn_type_code');
    }

    public function approvalEmployeeLevel(): BelongsTo
    {
        return $this->belongsTo(EmployeeLevel::class, 'itt_appr_emp_type', 'et_emp_type');
    }
}
