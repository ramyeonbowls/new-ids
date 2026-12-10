<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Salesman;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Salesman\ShippingZone;

class ShippingZoneController extends ServerMasterController
{
    protected string $modelClass = ShippingZone::class;

    protected array $fields = ['zm_region', 'zm_entity', 'zm_branch', 'zm_zone_id', 'zm_zone_desc'];

    protected array $searchable = ['zm_region', 'zm_entity', 'zm_branch', 'zm_zone_id', 'zm_zone_desc'];

    protected array $sortable = ['zm_region', 'zm_entity', 'zm_branch', 'zm_zone_id', 'created_at'];

    protected array $uniqueKey = ['zm_region', 'zm_entity', 'zm_branch', 'zm_zone_id'];

    protected array $rules = [
        'zm_region' => ['required', 'string', 'max:20', 'exists:gm_org_region,rg_region_code'],
        'zm_entity' => ['required', 'string', 'max:20', 'exists:gm_org_entity,ge_entity_id'],
        'zm_branch' => ['required', 'string', 'max:20', 'exists:gm_org_branch,br_branch_id'],
        'zm_zone_id' => ['required', 'string', 'max:20'],
        'zm_zone_desc' => ['nullable', 'string', 'max:100'],
    ];
}
