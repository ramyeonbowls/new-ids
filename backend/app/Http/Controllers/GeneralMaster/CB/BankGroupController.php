<?php

namespace App\Http\Controllers\GeneralMaster\CB;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\CB\BankGroup;

class BankGroupController extends ServerMasterController
{
    protected string $modelClass = BankGroup::class;

    protected array $fields = ['bg_group_id', 'bg_group', 'bg_user_define1', 'bg_user_define2'];

    protected array $searchable = ['bg_group_id', 'bg_group', 'bg_user_define1', 'bg_user_define2'];

    protected array $sortable = ['bg_group_id', 'bg_group', 'bg_user_define1', 'bg_user_define2', 'created_at'];

    protected array $uniqueKey = ['bg_group_id', 'bg_user_define1'];

    protected array $rules = [
        'bg_group_id' => ['required', 'string', 'max:7'],
        'bg_group' => ['nullable', 'string', 'max:50'],
        'bg_user_define1' => ['required', 'string', 'max:10', 'in:IN,EX'],
        'bg_user_define2' => ['nullable', 'string', 'max:10'],
    ];
}
