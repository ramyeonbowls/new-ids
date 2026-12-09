<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_org_region', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('rg_region_code', 20)->unique();
            $table->string('rg_region_desc', 30)->nullable();
            $table->string('rg_region_short', 50)->nullable();
            $table->string('rg_pin', 25)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_org_region');
    }
};
