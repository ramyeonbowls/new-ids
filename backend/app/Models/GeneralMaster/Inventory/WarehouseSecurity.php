<?php

namespace App\Models\GeneralMaster\Inventory;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class WarehouseSecurity extends Model
{
    use HasUuids;

    protected $table = 'im_wh_loc_security';

    protected $fillable = [
        'ws_user_id', 'ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2',
        'ws_input_txn_allow', 'ws_transfer_txn_allow', 'ws_initial_physical', 'ws_release_physical',
        'ws_shipment_entry', 'ws_receipt_entry', 'created_by', 'updated_by',
    ];
}
