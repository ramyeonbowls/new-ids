<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('so_order_type', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('ot_order_type', 5);
            $table->string('ot_desc', 15)->nullable();
            $table->string('ot_transaction_type', 5)->nullable();
            $table->char('ot_edit_price_allowed', 1)->nullable();
            $table->char('ot_edit_date_allowed', 1)->nullable();
            $table->char('ot_order_allowed', 1)->nullable();
            $table->char('ot_sales_flaq', 1)->nullable();
            $table->char('ot_edit_after_release_allowed', 1)->nullable();
            $table->string('ot_default_price_list', 10)->nullable();
            $table->string('ot_non_inventory_txn_type', 5)->nullable();
            $table->string('ot_inventory_txn_sls_type', 5)->nullable();
            $table->string('ot_inventory_txn_sls_cancel_type', 5)->nullable();
            $table->string('ot_inventory_txn_pod_type', 5)->nullable();
            $table->string('ot_bonus_txn_type', 5)->nullable();
            $table->string('ot_invoice_type', 5)->nullable();
            $table->string('ot_return_type', 5)->nullable();
            $table->char('ot_process_req', 1)->nullable();
            $table->char('ot_sumordr_flag', 1)->nullable();
            $table->char('ot_ship_flag', 1)->nullable();
            $table->char('ot_pod_flag', 1)->nullable();
            $table->char('ot_inv_flag', 1)->nullable();
            $table->string('ot_type_opr_sld', 5)->nullable();
            $table->string('ot_oth_type_opr_sld', 5)->nullable();
            $table->string('ot_counter_cust', 5)->nullable();
            $table->string('ot_txn_pod_cancel_type', 5)->nullable();
            $table->char('ot_partial_shipment_allowed', 1)->default('Y');
            $table->char('ot_appr_flag', 1)->nullable();
            $table->char('ot_with_inv_ref', 1)->default('N');
            $table->char('ot_coll_all_inv', 1)->nullable();
            $table->char('ot_rn_fnfp', 1)->nullable();
            $table->char('ot_ord_uom1_allowed', 1)->nullable();
            $table->char('ot_fms_flag', 1)->nullable();
            $table->char('ot_ship_cancel_flag', 1)->default('N');
            $table->char('ot_pod_cancel_flag', 1)->default('N');
            $table->char('ot_inv_cancel_flag', 1)->default('N');
            $table->integer('ot_req_delivery_day')->nullable();
            $table->char('ot_invdate_as_podedit_flag', 1)->nullable();
            $table->string('ot_pod_date_type', 2)->nullable();

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique('ot_order_type', 'uq_so_order_type_ot_order_type');
            $table->foreign('ot_default_price_list')->references('ipc_code')->on('im_price_code');
            $table->foreign('ot_counter_cust')->references('cct_cust_counter_type')->on('gm_cust_counter_type');
            $table->foreign('ot_type_opr_sld')->references('sopt_code')->on('gm_spgm_opt_type');
            $table->foreign('ot_oth_type_opr_sld')->references('sopt_code')->on('gm_spgm_opt_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('so_order_type');
    }
};
