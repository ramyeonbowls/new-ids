<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_spgm_area', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('sa_region', 20);
            $table->string('sa_entity', 20);
            $table->string('sa_branch', 20);
            $table->string('sa_salesman_id', 20);
            $table->string('sa_area_id', 20);

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['sa_region', 'sa_entity', 'sa_branch', 'sa_salesman_id', 'sa_area_id'], 'uq_gm_spgm_area_business');
            $table->foreign('sa_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['sa_region', 'sa_entity'])->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['sa_region', 'sa_entity', 'sa_branch'])->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign(['sa_salesman_id', 'sa_region', 'sa_entity', 'sa_branch'])->references(['gms_salesman_id', 'gms_region', 'gms_entity', 'gms_branch'])->on('gm_spgm_master');
            $table->foreign('sa_area_id')->references('ac_area_id')->on('gm_cust_area');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_spgm_area');
    }
};
