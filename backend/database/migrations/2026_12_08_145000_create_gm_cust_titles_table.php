<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_cust_title', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ct_cust_title_code', 20)->nullable()->unique();
            $table->string('ct_cust_title', 20)->nullable();
            $table->string('ct_cust_title_desc', 100)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_cust_title');
    }
};
