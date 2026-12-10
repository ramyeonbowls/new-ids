<?php

namespace App\Http\Controllers\GeneralMaster\UserMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\UserMaster\WebMenu;

class WebMenuController extends ServerMasterController
{
    protected string $modelClass = WebMenu::class;

    protected array $fields = ['menuid', 'previd', 'level', 'menu', 'mlink', 'menufn', 'menuseq', 'menupd', 'sts', 'tcode'];

    protected array $searchable = ['menu', 'mlink', 'menufn', 'tcode'];

    protected array $sortable = ['menuid', 'previd', 'level', 'menu', 'menuseq', 'created_at'];

    protected array $uniqueKey = ['menuid'];

    protected array $rules = [
        'menuid' => ['sometimes', 'integer', 'exists:web_menu,menuid'],
        'previd' => ['nullable', 'integer'],
        'level' => ['nullable', 'integer'],
        'menu' => ['nullable', 'string', 'max:100'],
        'mlink' => ['nullable', 'string', 'max:255'],
        'menufn' => ['nullable', 'string', 'max:50'],
        'menuseq' => ['nullable', 'integer'],
        'menupd' => ['nullable', 'string', 'max:200'],
        'sts' => ['nullable', 'string', 'max:255'],
        'tcode' => ['required', 'string', 'max:20'],
    ];
}
