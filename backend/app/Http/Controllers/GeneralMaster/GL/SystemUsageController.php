<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\SystemUsage;

class SystemUsageController extends ServerMasterController
{
    protected string $modelClass = SystemUsage::class;

    protected array $fields = ['jtc_system_usage', 'jtc_system_usage_description'];

    protected array $searchable = ['jtc_system_usage', 'jtc_system_usage_description'];

    protected array $sortable = ['jtc_system_usage', 'jtc_system_usage_description', 'created_at'];

    protected array $uniqueKey = ['jtc_system_usage'];

    protected array $rules = [
        'jtc_system_usage' => ['required', 'string', 'max:3'],
        'jtc_system_usage_description' => ['required', 'string', 'max:150'],
    ];
}
