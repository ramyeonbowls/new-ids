<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\AddressBookType;

class AddressBookTypeController extends ServerMasterController
{
    protected string $modelClass = AddressBookType::class;

    protected array $fields = ['adb_type_id', 'adb_type_description'];

    protected array $searchable = ['adb_type_id', 'adb_type_description'];

    protected array $sortable = ['adb_type_id', 'adb_type_description', 'created_at'];

    protected array $uniqueKey = ['adb_type_id'];

    protected array $rules = [
        'adb_type_id' => ['required', 'string', 'max:2'],
        'adb_type_description' => ['nullable', 'string', 'max:150'],
    ];
}
