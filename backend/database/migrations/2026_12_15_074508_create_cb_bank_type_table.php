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
        Schema::create('cb_bank_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('bt_bank_type_id', 7)->unique();
            $table->string('bt_bank_type', 50)->nullable();
            $table->string('bt_allow_manual_txn_entry', 1)->nullable();
            $table->string('bt_allow_ap', 1)->nullable();
            $table->string('bt_allow_ar', 1)->nullable();
            $table->string('bt_pref_in', 3)->default('');
            $table->string('bt_pref_out', 3)->default('');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cb_bank_type');
    }
};
