<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_pack_size', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ips_size_code', 5)->unique('uq_im_prd_pack_size_code');
            $table->string('ips_size_short_desc', 40)->nullable();
            $table->string('ips_size_long_desc', 30)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_pack_size');
    }
};
