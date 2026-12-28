<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_ar_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ar_type_code', 5)->unique('uq_gm_ar_type_code');
            $table->string('ar_type_desc', 150)->nullable();

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_ar_type');
    }
};
