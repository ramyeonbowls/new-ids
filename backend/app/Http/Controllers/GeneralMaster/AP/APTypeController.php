<?php

namespace App\Http\Controllers\GeneralMaster\AP;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AP\APType;

class APTypeController extends ServerMasterController
{
    protected string $modelClass = APType::class;

    protected array $fields = ['aty_type', 'aty_description', 'aty_flag'];

    protected array $searchable = ['aty_type', 'aty_description', 'aty_flag'];

    protected array $sortable = ['aty_type', 'aty_description', 'aty_flag', 'created_at'];

    protected array $uniqueKey = ['aty_type'];

    protected array $rules = [
        'aty_type' => ['required', 'string', 'max:5'],
        'aty_description' => ['nullable', 'string', 'max:150'],
        'aty_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
    ];
}
