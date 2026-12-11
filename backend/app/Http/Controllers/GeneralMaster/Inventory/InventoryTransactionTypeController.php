<?php

namespace App\Http\Controllers\GeneralMaster\Inventory;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\Inventory\InventoryTransactionType;

class InventoryTransactionTypeController extends ServerMasterController
{
    protected string $modelClass = InventoryTransactionType::class;

    protected array $fields = ['tt_txn_type_code', 'tt_txn_type_description', 'tt_allow_inventory_txn_entry', 'tt_allow_negative_qty_entry', 'tt_negative_qty_value', 'tt_update_qty_on_hand', 'tt_update_stock_movement', 'tt_interface_to_gl', 'tt_gl_txn_type', 'tt_movement_weekly_txn_type', 'tt_mov_weekly_txn_type_dec'];

    protected array $searchable = ['tt_txn_type_code', 'tt_txn_type_description', 'tt_allow_inventory_txn_entry', 'tt_allow_negative_qty_entry', 'tt_negative_qty_value', 'tt_update_qty_on_hand', 'tt_update_stock_movement', 'tt_interface_to_gl', 'tt_gl_txn_type', 'tt_movement_weekly_txn_type', 'tt_mov_weekly_txn_type_dec'];

    protected array $sortable = ['tt_txn_type_code', 'tt_txn_type_description', 'tt_allow_inventory_txn_entry', 'tt_allow_negative_qty_entry', 'tt_negative_qty_value', 'tt_update_qty_on_hand', 'tt_update_stock_movement', 'tt_interface_to_gl', 'tt_gl_txn_type', 'tt_movement_weekly_txn_type', 'tt_mov_weekly_txn_type_dec', 'created_at'];

    protected array $uniqueKey = ['tt_txn_type_code'];

    protected array $rules = [
        'tt_txn_type_code' => ['required', 'string', 'max:5'],
        'tt_txn_type_description' => ['nullable', 'string', 'max:100'],
        'tt_allow_inventory_txn_entry' => ['nullable', 'string', 'max:1'],
        'tt_allow_negative_qty_entry' => ['nullable', 'string', 'max:1'],
        'tt_negative_qty_value' => ['nullable', 'string', 'max:1'],
        'tt_update_qty_on_hand' => ['nullable', 'string', 'max:1'],
        'tt_update_stock_movement' => ['nullable', 'string', 'max:1'],
        'tt_interface_to_gl' => ['nullable', 'string', 'max:1'],
        'tt_gl_txn_type' => ['nullable', 'string', 'max:5'],
        'tt_movement_weekly_txn_type' => ['nullable', 'string', 'max:5'],
        'tt_mov_weekly_txn_type_dec' => ['nullable', 'string', 'max:30'],
    ];
}
