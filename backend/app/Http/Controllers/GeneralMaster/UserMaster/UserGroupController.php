<?php

namespace App\Http\Controllers\GeneralMaster\UserMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\UserMaster\UserGroup;

class UserGroupController extends ServerMasterController
{
    protected string $modelClass = UserGroup::class;

    protected array $fields = ['groupid', 'groupname'];

    protected array $searchable = ['groupid', 'groupname'];

    protected array $sortable = ['groupid', 'groupname', 'created_at'];

    protected array $uniqueKey = ['groupid'];

    protected array $rules = [
        'groupid' => ['required', 'string', 'max:16'],
        'groupname' => ['required', 'string', 'max:100'],
    ];
}
