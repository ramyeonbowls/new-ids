<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Employee;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Employee\Employee;

class EmployeeController extends ServerMasterController
{
    protected string $modelClass = Employee::class;

    protected array $fields = [
        'ge_region', 'ge_entity', 'ge_branch', 'ge_employee_id', 'ge_employee_name',
        'ge_employee_level', 'ge_active_flag', 'ge_incentive_group', 'ge_recomen_by',
        'ge_sex', 'ge_marital_status', 'ge_join_date', 'ge_address1', 'ge_address2',
        'ge_address3', 'ge_proviency', 'ge_city', 'ge_postal_code', 'ge_phone',
        'ge_email', 'ge_last_company', 'ge_mobile_ph1', 'ge_mobile_ph2',
        'ge_date_of_birth', 'ge_religion', 'ge_citizen_id', 'ge_bank_account_id',
        'ge_bank_account_number', 'ge_last_education_level', 'ge_graduation_flag',
        'ge_graduation_year', 'ge_language_abality1', 'ge_language_abality2',
        'ge_language_abality3', 'ge_height', 'ge_weight', 'ge_face', 'ge_skin',
        'ge_shirt', 'ge_pants', 'ge_shoe', 'ge_family_name', 'ge_familly_address1',
        'ge_family_phone', 'ge_sign_path',
    ];

    protected array $searchable = ['ge_region', 'ge_entity', 'ge_branch', 'ge_employee_id', 'ge_employee_name', 'ge_employee_level', 'ge_phone', 'ge_email'];

    protected array $sortable = ['ge_employee_id', 'ge_employee_name', 'ge_employee_level', 'ge_active_flag', 'created_at'];

    protected array $uniqueKey = ['ge_employee_id'];

    protected array $rules = [
        'ge_region' => ['nullable', 'string', 'max:20'],
        'ge_entity' => ['nullable', 'string', 'max:20'],
        'ge_branch' => ['nullable', 'string', 'max:20'],
        'ge_employee_id' => ['required', 'string', 'max:20'],
        'ge_employee_name' => ['nullable', 'string', 'max:100'],
        'ge_employee_level' => ['nullable', 'string', 'max:15', 'exists:gm_employee_level,et_emp_type'],
        'ge_active_flag' => ['nullable', 'string', 'max:1'],
        'ge_incentive_group' => ['nullable', 'string', 'max:5'],
        'ge_recomen_by' => ['nullable', 'string', 'max:30'],
        'ge_sex' => ['nullable', 'string', 'max:1'],
        'ge_marital_status' => ['nullable', 'string', 'max:1'],
        'ge_join_date' => ['nullable', 'date'],
        'ge_address1' => ['nullable', 'string', 'max:50'],
        'ge_address2' => ['nullable', 'string', 'max:50'],
        'ge_address3' => ['nullable', 'string', 'max:50'],
        'ge_proviency' => ['nullable', 'string', 'max:50'],
        'ge_city' => ['nullable', 'string', 'max:50'],
        'ge_postal_code' => ['nullable', 'string', 'max:15'],
        'ge_phone' => ['nullable', 'string', 'max:15'],
        'ge_email' => ['nullable', 'email', 'max:50'],
        'ge_last_company' => ['nullable', 'string', 'max:20'],
        'ge_mobile_ph1' => ['nullable', 'string', 'max:15'],
        'ge_mobile_ph2' => ['nullable', 'string', 'max:15'],
        'ge_date_of_birth' => ['nullable', 'date'],
        'ge_religion' => ['nullable', 'string', 'max:1'],
        'ge_citizen_id' => ['nullable', 'string', 'max:20'],
        'ge_bank_account_id' => ['nullable', 'string', 'max:5'],
        'ge_bank_account_number' => ['nullable', 'string', 'max:20'],
        'ge_last_education_level' => ['nullable', 'string', 'max:1'],
        'ge_graduation_flag' => ['nullable', 'string', 'max:1'],
        'ge_graduation_year' => ['nullable', 'date'],
        'ge_language_abality1' => ['nullable', 'string', 'max:20'],
        'ge_language_abality2' => ['nullable', 'string', 'max:20'],
        'ge_language_abality3' => ['nullable', 'string', 'max:20'],
        'ge_height' => ['nullable', 'string', 'max:5'],
        'ge_weight' => ['nullable', 'string', 'max:5'],
        'ge_face' => ['nullable', 'string', 'max:15'],
        'ge_skin' => ['nullable', 'string', 'max:15'],
        'ge_shirt' => ['nullable', 'string', 'max:2'],
        'ge_pants' => ['nullable', 'string', 'max:2'],
        'ge_shoe' => ['nullable', 'string', 'max:2'],
        'ge_family_name' => ['nullable', 'string', 'max:50'],
        'ge_familly_address1' => ['nullable', 'string', 'max:100'],
        'ge_family_phone' => ['nullable', 'string', 'max:15'],
        'ge_sign_path' => ['nullable', 'string', 'max:100'],
    ];
}
