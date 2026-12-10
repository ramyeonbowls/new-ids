<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gm_org_entity', function (Blueprint $table): void {
            $table->unique('ge_entity_id', 'uq_gm_org_entity_entity_id');
        });
        Schema::table('gm_org_branch', function (Blueprint $table): void {
            $table->unique('br_branch_id', 'uq_gm_org_branch_branch_id');
        });

        Schema::create('gm_zone_master', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('zm_region', 20);
            $table->string('zm_entity', 20);
            $table->string('zm_branch', 20);
            $table->string('zm_zone_id', 20);
            $table->string('zm_zone_desc', 100)->nullable();
            $table->unique(['zm_region', 'zm_entity', 'zm_branch', 'zm_zone_id'], 'uq_gm_zone_master_business_key');
            $table->foreign('zm_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign('zm_entity')->references('ge_entity_id')->on('gm_org_entity');
            $table->foreign('zm_branch')->references('br_branch_id')->on('gm_org_branch');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_zone_master');
        Schema::table('gm_org_branch', function (Blueprint $table): void {
            $table->dropUnique('uq_gm_org_branch_branch_id');
        });
        Schema::table('gm_org_entity', function (Blueprint $table): void {
            $table->dropUnique('uq_gm_org_entity_entity_id');
        });
    }
};
