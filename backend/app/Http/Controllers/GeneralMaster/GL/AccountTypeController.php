<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\AccountType;

class AccountTypeController extends ServerMasterController
{
    protected string $modelClass = AccountType::class;

    protected array $fields = ['at_account_type', 'at_account_type_description', 'at_retained_earning_flag', 'at_balance_forward_flag'];

    protected array $searchable = ['at_account_type', 'at_account_type_description', 'at_retained_earning_flag', 'at_balance_forward_flag'];

    protected array $sortable = ['at_account_type', 'at_account_type_description', 'at_retained_earning_flag', 'at_balance_forward_flag', 'created_at'];

    protected array $uniqueKey = ['at_account_type'];

    protected array $rules = [
        'at_account_type' => ['required', 'string', 'max:3'],
        'at_account_type_description' => ['nullable', 'string', 'max:20'],
        'at_retained_earning_flag' => ['nullable', 'string', 'max:1'],
        'at_balance_forward_flag' => ['nullable', 'string', 'max:1'],
    ];
}
