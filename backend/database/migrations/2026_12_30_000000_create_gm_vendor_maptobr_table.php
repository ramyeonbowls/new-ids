<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A composite foreign key needs a unique key on the referenced columns; another migration may already own it.
        if (! Schema::hasIndex('gm_vendor_master', ['gvm_vendor_code1', 'gvm_vendor_code2'], 'unique')) {
            Schema::table('gm_vendor_master', function (Blueprint $table): void {
                $table->unique(['gvm_vendor_code1', 'gvm_vendor_code2'], 'uq_gm_vendor_master_vendor_codes');
            });
        }

        Schema::create('gm_vendor_maptobr', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            // Vendor codes match the length in gm_vendor_master, as SQL Server requires for foreign keys.
            $table->string('gvb_vendor_code1', 7);
            $table->string('gvb_vendor_code2', 7);
            $table->string('gvb_regioncode', 20);
            $table->string('gvb_entitycode', 20);
            $table->string('gvb_branchcode', 20);
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['gvb_vendor_code1', 'gvb_vendor_code2', 'gvb_regioncode', 'gvb_entitycode', 'gvb_branchcode'], 'uq_gm_vendor_maptobr_business_key');
            $table->foreign('gvb_regioncode', 'fk_gm_vendor_maptobr_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['gvb_regioncode', 'gvb_entitycode'], 'fk_gm_vendor_maptobr_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['gvb_regioncode', 'gvb_entitycode', 'gvb_branchcode'], 'fk_gm_vendor_maptobr_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign(['gvb_vendor_code1', 'gvb_vendor_code2'], 'fk_gm_vendor_maptobr_vendor')->references(['gvm_vendor_code1', 'gvm_vendor_code2'])->on('gm_vendor_master');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_vendor_maptobr');
    }
};
