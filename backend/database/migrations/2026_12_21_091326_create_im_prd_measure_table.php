<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_measure', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('pmc_uom_code', 6)->unique();
            $table->string('pmc_uom_description', 40)->nullable();
            $table->string('pmc_remarks', 30)->nullable();
            $table->string('pmc_unit_code', 10)->nullable();
            $table->foreign('pmc_unit_code')->references('gmut_unit_code')->on('gm_unit_tax');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_measure');
    }
};
