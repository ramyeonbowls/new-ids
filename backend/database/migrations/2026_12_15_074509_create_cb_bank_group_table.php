<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cb_bank_group', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('bg_group_id', 7);
            $table->string('bg_group', 50)->nullable();
            $table->string('bg_user_define1', 10)->default('IN');
            $table->string('bg_user_define2', 10)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['bg_group_id', 'bg_user_define1'], 'uq_cb_bank_group_group_id_user_define1');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cb_bank_group');
    }
};
