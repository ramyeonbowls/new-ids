<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_employee_level', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('et_emp_type', 15)->unique();
            $table->string('et_emp_desc', 50)->nullable();
            $table->string('et_emp_short', 30)->nullable();
            $table->string('et_emp_group', 16)->nullable();
            $table->foreign('et_emp_group')->references('groupid')->on('web_usr_group');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_employee_level');
    }
};
