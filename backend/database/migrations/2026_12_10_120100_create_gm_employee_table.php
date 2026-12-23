<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_employee', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ge_region', 20)->default('');
            $table->string('ge_entity', 20)->default('');
            $table->string('ge_branch', 20)->default('');
            $table->string('ge_employee_id', 20)->unique();
            $table->string('ge_employee_name', 100)->nullable();
            $table->string('ge_employee_level', 15)->nullable();
            $table->string('ge_active_flag', 1)->nullable();
            $table->string('ge_incentive_group', 5)->nullable();
            $table->string('ge_recomen_by', 30)->nullable();
            $table->string('ge_sex', 1)->nullable();
            $table->string('ge_marital_status', 1)->nullable();
            $table->date('ge_join_date')->nullable();
            $table->string('ge_address1', 50)->nullable();
            $table->string('ge_address2', 50)->nullable();
            $table->string('ge_address3', 50)->nullable();
            $table->string('ge_proviency', 50)->nullable();
            $table->string('ge_city', 50)->nullable();
            $table->string('ge_postal_code', 15)->nullable();
            $table->string('ge_phone', 15)->nullable();
            $table->string('ge_email', 50)->nullable();
            $table->string('ge_last_company', 20)->nullable();
            $table->string('ge_mobile_ph1', 15)->nullable();
            $table->string('ge_mobile_ph2', 15)->nullable();
            $table->date('ge_date_of_birth')->nullable();
            $table->string('ge_religion', 1)->nullable();
            $table->string('ge_citizen_id', 20)->nullable();
            $table->string('ge_bank_account_id', 5)->nullable();
            $table->string('ge_bank_account_number', 20)->nullable();
            $table->string('ge_last_education_level', 1)->nullable();
            $table->string('ge_graduation_flag', 1)->nullable();
            $table->date('ge_graduation_year')->nullable();
            $table->string('ge_language_abality1', 20)->nullable();
            $table->string('ge_language_abality2', 20)->nullable();
            $table->string('ge_language_abality3', 20)->nullable();
            $table->string('ge_height', 5)->nullable();
            $table->string('ge_weight', 5)->nullable();
            $table->string('ge_face', 15)->nullable();
            $table->string('ge_skin', 15)->nullable();
            $table->string('ge_shirt', 2)->nullable();
            $table->string('ge_pants', 2)->nullable();
            $table->string('ge_shoe', 2)->nullable();
            $table->string('ge_family_name', 50)->nullable();
            $table->string('ge_familly_address1', 100)->nullable();
            $table->string('ge_family_phone', 15)->nullable();
            $table->string('ge_sign_path', 100)->nullable();
            $table->foreign('ge_employee_level')->references('et_emp_type')->on('gm_employee_level');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_employee');
    }
};
