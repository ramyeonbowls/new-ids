<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_vendor_classification', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gvc_vendor_class_code', 5)->unique();
            $table->string('gvc_class_desc', 30)->nullable();
            $table->string('gvc_remark', 50)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_vendor_classification');
    }
};
