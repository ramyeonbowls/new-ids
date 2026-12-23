<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_cust_industry', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ci_cust_industry', 10)->unique();
            $table->string('ci_cust_industry_desc', 40)->nullable();
            $table->string('ci_cust_industry_short', 30)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        Schema::create('gm_cust_market', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('psr_pasar_id', 5)->unique();
            $table->string('psr_sort_desc', 20)->nullable();
            $table->string('psr_long_desc', 50)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        Schema::create('gm_cust_location', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('cl_cust_location', 5)->unique();
            $table->string('cl_cust_location_desc', 40)->nullable();
            $table->string('cl_cust_location_short', 30)->nullable();
            $table->string('cl_cust_flg_pharmacy', 1)->default('N');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        Schema::create('gm_term', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gmt_term_id', 5)->unique();
            $table->integer('gmt_term_days')->nullable();
            $table->string('gmt_description', 30)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_term');
        Schema::dropIfExists('gm_cust_location');
        Schema::dropIfExists('gm_cust_market');
        Schema::dropIfExists('gm_cust_industry');
    }
};
