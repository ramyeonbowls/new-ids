<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('gm_currency', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('cc_currency_code', 5)->unique();
            $table->string('cc_currency_desc', 30)->nullable();
            $table->string('cc_currency_type', 1)->nullable();
            $table->float('cc_upp_rate_to_home')->nullable();
            $table->float('cc_mdl_rate_to_home')->nullable();
            $table->float('cc_low_rate_to_home')->nullable();
            $table->string('cc_remarks', 50)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gm_currency');
    }
};
