<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A composite foreign key needs a unique key on exactly the referenced columns.
        Schema::table('gm_vendor_master', function (Blueprint $table): void {
            $table->unique(['gvm_vendor_code1', 'gvm_vendor_code2'], 'uq_gm_vendor_master_vendor_codes');
        });

        Schema::create('gm_leadtime_master', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ltm_region', 20);
            $table->string('ltm_entity', 20);
            $table->string('ltm_branch', 20);
            $table->string('ltm_vendor_code1', 7);
            $table->string('ltm_vendor_code2', 7);
            $table->integer('ltm_leadtime1')->nullable();
            $table->integer('ltm_leadtime2')->nullable();
            $table->integer('ltm_exp_pr_doc')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['ltm_region', 'ltm_entity', 'ltm_branch', 'ltm_vendor_code1', 'ltm_vendor_code2'], 'uq_gm_leadtime_master_business_key');
            $table->foreign('ltm_region', 'fk_gm_leadtime_master_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['ltm_region', 'ltm_entity'], 'fk_gm_leadtime_master_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['ltm_region', 'ltm_entity', 'ltm_branch'], 'fk_gm_leadtime_master_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign(['ltm_vendor_code1', 'ltm_vendor_code2'], 'fk_gm_leadtime_master_vendor')->references(['gvm_vendor_code1', 'gvm_vendor_code2'])->on('gm_vendor_master');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_leadtime_master');

        Schema::table('gm_vendor_master', function (Blueprint $table): void {
            $table->dropUnique('uq_gm_vendor_master_vendor_codes');
        });
    }
};
