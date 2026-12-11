<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_stock_txn_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('tt_txn_type_code', 5)->unique();
            $table->string('tt_txn_type_description', 100)->nullable();
            $table->string('tt_allow_inventory_txn_entry', 1)->nullable();
            $table->string('tt_allow_negative_qty_entry', 1)->nullable();
            $table->string('tt_negative_qty_value', 1)->nullable();
            $table->string('tt_update_qty_on_hand', 1)->nullable();
            $table->string('tt_update_stock_movement', 1)->nullable();
            $table->string('tt_interface_to_gl', 1)->nullable();
            $table->string('tt_gl_txn_type', 5)->nullable();
            $table->string('tt_movement_weekly_txn_type', 5)->nullable();
            $table->string('tt_mov_weekly_txn_type_dec', 30)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_stock_txn_type');
    }
};
