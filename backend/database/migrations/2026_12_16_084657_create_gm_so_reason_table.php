<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_so_reason', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('kode', 5)->unique();
            $table->string('ket', 50)->nullable();
            $table->string('remark_flag', 1)->default('N');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_so_reason');
    }
};
