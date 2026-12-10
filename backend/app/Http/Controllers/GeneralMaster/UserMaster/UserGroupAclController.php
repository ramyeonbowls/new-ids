<?php

namespace App\Http\Controllers\GeneralMaster\UserMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\UserMaster\UserGroupAcl;

class UserGroupAclController extends ServerMasterController
{
    protected string $modelClass = UserGroupAcl::class;

    protected array $fields = ['menuid', 'groupid'];

    protected array $searchable = ['groupid'];

    protected array $sortable = ['menuid', 'groupid', 'created_at'];

    protected array $uniqueKey = ['menuid', 'groupid'];

    protected array $rules = [
        'menuid' => ['required', 'integer', 'exists:web_menu,menuid'],
        'groupid' => ['required', 'string', 'max:16', 'exists:web_usr_group,groupid'],
    ];
}
