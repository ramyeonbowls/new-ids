<?php

namespace App\Models\GeneralMaster\Inventory;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class InventoryTransactionType extends Model
{
    use HasUuids;

    protected $table = 'im_stock_txn_type';

    protected $fillable = [
        'tt_txn_type_code',
        'tt_txn_type_description',
        'tt_allow_inventory_txn_entry',
        'tt_allow_negative_qty_entry',
        'tt_negative_qty_value',
        'tt_update_qty_on_hand',
        'tt_update_stock_movement',
        'tt_interface_to_gl',
        'tt_gl_txn_type',
        'tt_movement_weekly_txn_type',
        'tt_mov_weekly_txn_type_dec',
        'created_by',
        'updated_by',
    ];
}
