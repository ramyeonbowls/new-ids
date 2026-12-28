<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gl_batch_source_codes', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('bsc_batch_source', 3)->unique('uq_gl_batch_source_codes_batch_source');
            $table->string('bsc_batch_source_description', 150);
            $table->string('bsc_password_required_flag', 1)->nullable();
            $table->string('bsc_closed_period_flag', 1)->nullable();
            $table->string('bsc_future_period', 1)->nullable();
            $table->string('bsc_executing_password', 8)->nullable();
            $table->string('bsc_allow_interface', 1)->nullable();
            $table->string('bsc_allow_void', 1)->nullable();

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gl_batch_source_codes');
    }
};
