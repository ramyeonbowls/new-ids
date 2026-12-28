<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\JournalType;

class JournalTypeController extends ServerMasterController
{
    protected string $modelClass = JournalType::class;

    protected array $fields = ['jtc_journal_type', 'jtc_journal_type_description'];

    protected array $searchable = ['jtc_journal_type', 'jtc_journal_type_description'];

    protected array $sortable = ['jtc_journal_type', 'jtc_journal_type_description', 'created_at'];

    protected array $uniqueKey = ['jtc_journal_type'];

    protected array $rules = [
        'jtc_journal_type' => ['required', 'string', 'max:3'],
        'jtc_journal_type_description' => ['required', 'string', 'max:150'],
    ];
}
