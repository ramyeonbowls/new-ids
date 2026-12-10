<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_vendor_category', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gvo_vendor_category_code', 5)->unique();
            $table->string('gvo_category_desc', 30)->nullable();
            $table->string('gvo_remark', 50)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_vendor_category');
    }
};
