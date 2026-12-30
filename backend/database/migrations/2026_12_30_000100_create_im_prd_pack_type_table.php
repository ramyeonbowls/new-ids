<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_pack_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ipt_type_code', 5)->unique('uq_im_prd_pack_type_code');
            $table->string('ipt_type_short_desc', 40)->nullable();
            $table->string('ipt_type_long_desc', 30)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_pack_type');
    }
};
