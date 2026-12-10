<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Employee;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Employee\EmployeeLevel;

class EmployeeLevelController extends ServerMasterController
{
    protected string $modelClass = EmployeeLevel::class;

    protected array $fields = ['et_emp_type', 'et_emp_desc', 'et_emp_short', 'et_emp_group'];

    protected array $searchable = ['et_emp_type', 'et_emp_desc', 'et_emp_short', 'et_emp_group'];

    protected array $sortable = ['et_emp_type', 'et_emp_desc', 'et_emp_short', 'et_emp_group', 'created_at'];

    protected array $uniqueKey = ['et_emp_type'];

    protected array $rules = [
        'et_emp_type' => ['required', 'string', 'max:15'],
        'et_emp_desc' => ['nullable', 'string', 'max:50'],
        'et_emp_short' => ['nullable', 'string', 'max:30'],
        'et_emp_group' => ['nullable', 'string', 'max:16', 'exists:web_usr_group,groupid'],
    ];
}
