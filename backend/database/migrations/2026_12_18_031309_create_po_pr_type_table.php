<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('po_pr_type', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('prt_id', 10)->unique();
            $table->string('prt_desc', 50);
            $table->string('prt_region', 20)->nullable();
            $table->string('prt_entity', 20)->nullable();
            $table->string('prt_branch', 20)->nullable();
            $table->string('prt_vendor1', 20)->nullable();
            $table->string('prt_vendor2', 20)->nullable();
            $table->char('prt_top', 1)->nullable();
            $table->char('prt_disc_onpay', 1)->nullable();
            $table->char('prt_purchase_type', 1)->nullable();
            $table->char('prt_edit_greater', 1)->nullable();
            $table->char('prt_edit_less', 1)->nullable();
            $table->integer('prt_duedate_appr')->nullable();
            $table->char('prt_flag_reason', 1)->nullable();
            $table->char('prt_flag_soref', 1)->nullable();
            $table->char('prt_flag_uom', 1)->nullable();
            $table->char('prt_flag_product', 1)->nullable();
            $table->char('prt_flag_generate', 1)->nullable();
            $table->char('prt_prref', 1)->nullable();
            $table->char('prt_br_pr', 1)->nullable();
            $table->char('prt_prd_pod', 1)->nullable();
            $table->char('prt_interface_to_po', 1)->default('Y');
            $table->char('prt_po_no_based_on_pr_branch', 1)->nullable();
            $table->char('prt_pr_uom', 1)->nullable();

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->foreign('prt_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['prt_region', 'prt_entity'])->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['prt_region', 'prt_entity', 'prt_branch'])->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('po_pr_type');
    }
};
