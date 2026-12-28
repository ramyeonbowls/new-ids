<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gl_journal_type_codes', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('jtc_journal_type', 3)->unique('uq_gl_journal_type_codes_journal_type');
            $table->string('jtc_journal_type_description', 150);

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gl_journal_type_codes');
    }
};
