<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_materai', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->double('mat_materai_val')->unique('uq_gm_materai_materai_val');
            $table->double('mat_amt_from')->nullable();
            $table->double('mat_amt_to')->nullable();
            $table->string('mat_flag', 1)->nullable();

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_materai');
    }
};
