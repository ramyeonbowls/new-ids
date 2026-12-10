<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_expedisi_master', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('em_expedisi_code', 25)->unique();
            $table->string('em_expedisi_name', 50)->nullable();
            $table->string('em_expedisi_full_name', 255)->nullable();
            $table->string('em_expedisi_type', 20)->nullable();
            $table->string('em_address1', 100)->nullable();
            $table->string('em_address2', 100)->nullable();
            $table->string('em_address3', 100)->nullable();
            $table->string('em_address4', 100)->nullable();
            $table->string('em_city', 50)->nullable();
            $table->string('em_phone', 50)->nullable();
            $table->string('em_contact_person', 50)->nullable();
            $table->string('em_email_name', 50)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_expedisi_master');
    }
};
