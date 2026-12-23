<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_org_entity', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ge_region_id', 20);
            $table->string('ge_entity_id', 20);
            $table->string('ge_entity_desc', 30)->nullable();
            $table->string('ge_address_1', 50)->nullable();
            $table->string('ge_address_2', 50)->nullable();
            $table->string('ge_address_3', 50)->nullable();
            $table->string('ge_city', 50)->nullable();
            $table->string('ge_postal_code', 5)->nullable();
            $table->string('ge_phone', 10)->nullable();
            $table->string('ge_fax', 10)->nullable();
            $table->string('ge_email', 30)->nullable();
            $table->string('ge_ptc1', 50)->nullable();
            $table->string('ge_title1', 50)->nullable();
            $table->string('ge_ptc2', 50)->nullable();
            $table->string('ge_title2', 50)->nullable();
            $table->string('ge_npwp', 20)->nullable();
            $table->string('ge_user_defined1', 50)->nullable();
            $table->string('ge_user_defined2', 50)->nullable();
            $table->string('ge_user_defined3', 50)->nullable();
            $table->string('ge_user_defined4', 50)->nullable();
            $table->string('ge_no_pengukuhan', 20)->nullable();
            $table->timestampTz('ge_tgl_pengukuhan')->nullable();
            $table->string('ge_tax_invoice_no', 10)->nullable();
            $table->string('ge_remark', 255)->nullable();
            $table->string('ge_branch_flag', 1)->nullable();
            $table->string('ge_division_flag', 1)->nullable();
            $table->string('ge_department_flag', 1)->nullable();
            $table->string('ge_filler_flag', 1)->nullable();
            $table->string('ge_entity_default', 1)->nullable();
            $table->string('ge_analisys_flag', 1)->nullable();
            $table->string('ge_presdir', 30)->nullable();
            $table->string('ge_manager_name', 30)->nullable();
            $table->string('ge_pin', 25)->nullable();
            $table->string('ge_lat', 24)->nullable();
            $table->string('ge_lng', 25)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['ge_region_id', 'ge_entity_id'], 'uq_gm_org_entity_region_entity');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_org_entity');
    }
};
