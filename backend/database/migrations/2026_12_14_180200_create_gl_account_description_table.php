<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gl_account_description', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ad_region_id', 20)->nullable();
            $table->string('ad_entity_id', 20)->nullable();
            $table->string('ad_branch_initial', 5)->default('00');
            $table->string('ad_division_id', 2)->nullable();
            $table->string('ad_department_id', 2)->nullable();
            $table->string('ad_major1', 2);
            $table->string('ad_major2', 4);
            $table->string('ad_minor', 3);
            $table->string('ad_analisys', 2);
            $table->string('ad_filler', 3)->nullable();
            $table->string('ad_address_book', 1)->nullable();
            $table->string('ad_name_key', 100)->nullable();
            $table->string('ad_description', 200)->nullable();
            $table->string('ad_status', 1)->nullable();
            $table->string('ad_account_type', 3)->nullable();
            $table->string('ad_usage', 1)->nullable();
            $table->string('ad_eliminated', 1)->nullable();
            $table->timestampTz('ad_last_date')->nullable();
            $table->string('ad_cash_id', 5)->nullable();
            $table->string('ad_rpt_anl01', 10)->nullable();
            $table->string('ad_rpt_anl02', 10)->nullable();
            $table->string('ad_rpt_anl03', 10)->nullable();
            $table->string('ad_rpt_anl04', 10)->nullable();
            $table->string('ad_rpt_anl05', 10)->nullable();
            $table->string('ad_rpt_anl06', 10)->nullable();
            $table->string('ad_rpt_anl07', 10)->nullable();
            $table->string('ad_rpt_anl08', 10)->nullable();
            $table->string('ad_rpt_anl09', 10)->nullable();
            $table->string('ad_rpt_anl10', 10)->nullable();
            $table->string('ad_dc_position', 1)->nullable();
            $table->smallInteger('ad_level')->nullable();
            $table->string('ad_parent_branch', 2)->nullable();
            $table->string('ad_parent_division', 2)->nullable();
            $table->string('ad_parent_department', 2)->nullable();
            $table->string('ad_parent_major1', 1)->nullable();
            $table->string('ad_parent_major2', 4)->nullable();
            $table->string('ad_parent_minor', 3)->nullable();
            $table->string('ad_parent_analysis', 2)->nullable();
            $table->string('ad_parent_filler', 3)->nullable();
            $table->string('ad_tax_code', 5)->nullable();
            $table->string('ad_cost_center_flag', 1)->nullable();
            $table->string('ad_cost_center_code', 10)->nullable();
            $table->string('ad_gl_group_interface_flag', 1)->nullable();
            $table->string('ad_branch_id', 20)->nullable();
            $table->string('ad_saldo_normal', 1)->default('D');
            $table->string('ad_manual_entry', 1)->default('N');
            $table->string('ad_grp_rpt', 2)->nullable();
            $table->unique(
                ['ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys'],
                'uq_gl_account_description_business_key',
            );
            $table->foreign('ad_tax_code')->references('gt_tax_id')->on('gs_tax');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gl_account_description');
    }
};
