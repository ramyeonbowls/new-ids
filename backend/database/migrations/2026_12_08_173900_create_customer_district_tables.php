<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_cust_area', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ac_area_id', 255)->unique();
            $table->string('ac_area_desc', 255)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        Schema::create('gm_cust_wilayah', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('wc_area_id', 255);
            $table->string('wc_wilayah_id', 255);
            $table->string('wc_wilayah_desc', 255)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['wc_area_id', 'wc_wilayah_id'], 'uq_gm_cust_wilayah_area_wilayah');
            $table->foreign('wc_area_id')->references('ac_area_id')->on('gm_cust_area');
        });

        Schema::create('gm_cust_rayon', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('rc_area_id', 255);
            $table->string('rc_wilayah_id', 255);
            $table->string('rc_rayon_id', 255);
            $table->string('rc_rayon_desc', 255)->nullable();
            $table->string('rc_rayon_postcode', 10)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(
                ['rc_area_id', 'rc_wilayah_id', 'rc_rayon_id'],
                'uq_gm_cust_rayon_area_wilayah_rayon'
            );
            $table->foreign(['rc_area_id', 'rc_wilayah_id'], 'fk_gm_cust_rayon_area')
                ->references(['wc_area_id', 'wc_wilayah_id'])
                ->on('gm_cust_wilayah');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_cust_rayon');
        Schema::dropIfExists('gm_cust_wilayah');
        Schema::dropIfExists('gm_cust_area');
    }
};
