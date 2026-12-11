<?php

namespace App\Http\Controllers\GeneralMaster\Inventory;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\Inventory\WarehouseType;

class WarehouseTypeController extends ServerMasterController
{
    protected string $modelClass = WarehouseType::class;

    protected array $fields = ['wt_type_id', 'wt_type_desc'];

    protected array $searchable = ['wt_type_id', 'wt_type_desc'];

    protected array $sortable = ['wt_type_id', 'wt_type_desc', 'created_at'];

    protected array $uniqueKey = ['wt_type_id'];

    protected array $rules = [
        'wt_type_id' => ['required', 'string', 'max:9'],
        'wt_type_desc' => ['nullable', 'string', 'max:30'],
    ];
}
