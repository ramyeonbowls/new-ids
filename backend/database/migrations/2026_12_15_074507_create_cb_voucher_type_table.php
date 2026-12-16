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
        Schema::create('cb_voucher_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('cb_voucher_type_id', 7)->unique();
            $table->string('cb_description', 50)->nullable();
            $table->string('cb_txn_type', 1)->nullable();
            $table->string('cb_allow_manual_txn_entry', 1)->nullable();
            $table->string('cb_ap_pay', 1)->nullable();
            $table->string('cb_ar_receipt', 1)->nullable();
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
        Schema::dropIfExists('cb_voucher_type');
    }
};
