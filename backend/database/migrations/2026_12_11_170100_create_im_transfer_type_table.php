<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_transfer_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('itt_transfer_txn_type_code', 5)->unique();
            $table->string('itt_transfer_txn_type_description', 100)->nullable();
            $table->string('itt_approval_flag', 1)->nullable();
            $table->string('itt_ontime_issued', 1)->nullable();
            $table->string('itt_txn_type_out_from_org_wh', 5);
            $table->string('itt_txn_type_pod_from_dest_wh', 5);
            $table->string('itt_txn_type_in_to_dest_wh', 5);
            $table->string('itt_txn_type_cancel', 5)->nullable();
            $table->string('itt_txn_type_cancel_pod', 5)->nullable();
            $table->string('itt_trans_antar_br', 1)->default('N');
            $table->string('itt_wh_from', 7)->nullable();
            $table->string('itt_wh_to', 7)->nullable();
            $table->string('itt_ship_flag', 1)->nullable();
            $table->string('itt_pod_flag', 1)->nullable();
            $table->string('itt_appr_emp_type', 15)->nullable();
            $table->string('itt_appr_email_br_from_flag', 1)->nullable();
            $table->string('itt_appr_email_br_to_flag', 1)->nullable();
            $table->string('itt_minimum_trans_flag', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        Schema::table('im_transfer_type', function (Blueprint $table): void {
            $table->foreign('itt_txn_type_out_from_org_wh')->references('tt_txn_type_code')->on('im_stock_txn_type');
            $table->foreign('itt_txn_type_pod_from_dest_wh')->references('tt_txn_type_code')->on('im_stock_txn_type');
            $table->foreign('itt_txn_type_in_to_dest_wh')->references('tt_txn_type_code')->on('im_stock_txn_type');
            $table->foreign('itt_txn_type_cancel')->references('tt_txn_type_code')->on('im_stock_txn_type');
            $table->foreign('itt_txn_type_cancel_pod')->references('tt_txn_type_code')->on('im_stock_txn_type');
            $table->foreign('itt_appr_emp_type')->references('et_emp_type')->on('gm_employee_level');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_transfer_type');
    }
};
