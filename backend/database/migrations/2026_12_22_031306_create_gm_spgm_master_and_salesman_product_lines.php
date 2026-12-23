<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_spgm_master', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gms_region', 20);
            $table->string('gms_entity', 20);
            $table->string('gms_branch', 20);
            $table->string('gms_employee', 20)->default('99999');
            $table->string('gms_salesman_id', 20);
            $table->string('gms_salesman_name', 30)->nullable();
            $table->string('gms_salesman_long_name', 100)->nullable();
            $table->string('gms_upper_level', 20)->nullable();
            $table->string('gms_group', 5)->nullable();
            $table->string('gms_category', 5)->nullable();
            $table->string('gms_operation_type', 5)->nullable();
            $table->date('gms_txn_date')->nullable();
            $table->string('gms_wh_loc1', 20)->nullable();
            $table->string('gms_wh_loc2', 20)->nullable();
            $table->string('gms_active_flag', 1)->nullable();
            $table->string('gms_sfa', 1)->default('N');
            $table->string('gms_pass', 20)->nullable();
            $table->smallInteger('gms_siklus')->default(3);
            $table->string('gms_salesman_area', 20)->nullable();
            $table->string('gms_license_plate', 20)->nullable();
            $table->string('gms_license_type', 5)->nullable();
            $table->string('gms_license_id', 20)->nullable();
            $table->date('gms_license_start')->nullable();
            $table->date('gms_license_end')->nullable();
            $table->integer('gms_work_time')->nullable();
            $table->string('gms_zona_id', 20)->nullable();
            $table->string('gms_notif_flag', 1)->default('N');
            $table->string('gms_non_route_flag', 1)->default('Y');

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['gms_region', 'gms_entity', 'gms_branch', 'gms_salesman_id'], 'uq_gm_spgm_master_business_key');
            $table->unique(['gms_salesman_id', 'gms_region', 'gms_entity', 'gms_branch'], 'uq_gm_spgm_master_fk_key');
            $table->foreign('gms_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['gms_region', 'gms_entity'], 'fk_gms_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['gms_region', 'gms_entity', 'gms_branch'], 'fk_gms_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign('gms_employee')->references('ge_employee_id')->on('gm_employee');
            $table->foreign('gms_group')->references('sg_code')->on('gm_spgm_grp');
            $table->foreign('gms_category')->references('sc_code')->on('gm_spgm_cat');
            $table->foreign('gms_operation_type')->references('sopt_code')->on('gm_spgm_opt_type');
        });

        Schema::create('so_sld_prdline', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ssp_salesman_id', 20);
            $table->string('ssp_spgm_group', 5)->nullable();
            $table->string('ssp_product_line', 16);
            $table->integer('ssp_baris_no')->default(0);
            $table->decimal('ssp_min_value', 20, 4)->nullable();
            $table->string('ssp_user_id', 10)->nullable();
            $table->string('koderegion', 20)->default('');
            $table->string('kodeentity', 20)->default('');
            $table->string('kodebranch', 20)->default('');

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['ssp_salesman_id', 'ssp_product_line', 'koderegion', 'kodeentity', 'kodebranch'], 'uq_so_sld_prdline_business');
            $table->foreign(['ssp_salesman_id', 'koderegion', 'kodeentity', 'kodebranch'], 'fk_sld_salesman')->references(['gms_salesman_id', 'gms_region', 'gms_entity', 'gms_branch'])->on('gm_spgm_master');
            $table->foreign('ssp_product_line')->references('pl_prd_line_code')->on('im_prd_line');
            $table->foreign('ssp_spgm_group')->references('sg_code')->on('gm_spgm_grp');
            $table->foreign('koderegion')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['koderegion', 'kodeentity'], 'fk_sld_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['koderegion', 'kodeentity', 'kodebranch'], 'fk_sld_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('so_sld_prdline');
        Schema::dropIfExists('gm_spgm_master');
    }
};
