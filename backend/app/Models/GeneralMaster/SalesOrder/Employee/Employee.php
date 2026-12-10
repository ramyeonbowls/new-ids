<?php

namespace App\Models\GeneralMaster\SalesOrder\Employee;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasUuids;

    protected $table = 'gm_employee';

    protected $fillable = [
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
        'ge_family_phone', 'ge_sign_path', 'created_by', 'updated_by',
    ];
}
