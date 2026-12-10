<?php

namespace App\Models\GeneralMaster\SalesOrder\Employee;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class EmployeeLevel extends Model
{
    use HasUuids;

    protected $table = 'gm_employee_level';

    protected $fillable = [
        'et_emp_type',
        'et_emp_desc',
        'et_emp_short',
        'et_emp_group',
        'created_by',
        'updated_by',
    ];
}
