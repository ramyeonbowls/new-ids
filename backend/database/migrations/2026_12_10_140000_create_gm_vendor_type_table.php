<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_vendor_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gvt_vendor_type_code', 3)->unique();
            $table->string('gvt_type_desc', 30)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_vendor_type');
    }
};
