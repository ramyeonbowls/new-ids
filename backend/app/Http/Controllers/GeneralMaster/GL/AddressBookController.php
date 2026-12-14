<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\AddressBook;

class AddressBookController extends ServerMasterController
{
    protected string $modelClass = AddressBook::class;

    protected array $fields = ['adb_book_id', 'adb_description', 'adb_type_id'];

    protected array $searchable = ['adb_book_id', 'adb_description', 'adb_type_id'];

    protected array $sortable = ['adb_book_id', 'adb_description', 'adb_type_id', 'created_at'];

    protected array $uniqueKey = ['adb_book_id'];

    protected array $rules = [
        'adb_book_id' => ['required', 'string', 'max:6'],
        'adb_description' => ['nullable', 'string', 'max:150'],
        'adb_type_id' => ['nullable', 'string', 'max:2', 'exists:gl_add_book_type,adb_type_id'],
    ];
}
