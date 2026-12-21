<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('po_gen_param', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('po_region', 20)->nullable();
            $table->string('po_entity', 20)->nullable();
            $table->string('po_branch', 20)->nullable();

            $table->string('po_pt_po_type_code', 5);
            $table->string('po_pt_description', 30)->nullable();
            $table->char('po_pt_allow_purchase_requisition', 1)->nullable();
            $table->char('po_pt_allow_account_payable_interface', 1)->nullable();
            $table->char('po_pt_type_by_order', 1)->nullable();
            $table->char('po_pt_type_for_inventory', 1)->nullable();
            $table->string('po_pt_ap_invoice_type', 5)->nullable();
            $table->string('po_pt_ap_type', 5)->nullable();
            $table->string('po_pt_return_type', 5)->nullable();
            $table->string('po_pt_inv_txn_code', 5)->nullable();
            $table->string('po_pt_non_inv_txt_code', 5)->nullable();
            $table->string('po_pt_inv_bonus_txn_code', 5)->nullable();
            $table->char('po_pt_linetype_message', 1)->nullable();
            $table->char('po_pt_prompt_ship_via', 1)->nullable();
            $table->char('po_pt_prompt_exim_charge', 1)->nullable();
            $table->char('po_pt_prompt_term_payment', 1)->nullable();
            $table->char('po_pt_prompt_reference_text', 1)->nullable();
            $table->char('po_pt_prompt_buyer', 1)->nullable();
            $table->char('po_pt_prompt_promise_delivery_date', 1)->nullable();
            $table->char('po_pt_prompt_request_delivery_date', 1)->nullable();
            $table->char('po_pt_prompt_tax', 1)->nullable();
            $table->char('po_pt_prompt_project', 1)->nullable();
            $table->char('po_pt_prompt_requestor', 1)->nullable();
            $table->char('po_pt_use_request_shipto', 1)->nullable();

            $table->string('po_pt_gl_branch', 20)->nullable();
            $table->string('po_pt_gl_division', 20)->nullable();
            $table->string('po_pt_gl_dept', 20)->nullable();
            $table->string('po_pt_gl_major1', 5)->nullable();
            $table->string('po_pt_gl_major2', 5)->nullable();
            $table->string('po_pt_gl_minor', 5)->nullable();
            $table->string('po_pt_gl_analisys', 5)->nullable();
            $table->string('po_pt_gl_filler', 5)->nullable();

            $table->string('po_pt_cancel_inv_txn_code', 5)->nullable();
            $table->char('po_pt_allow_edit_disc', 1)->default('Y');

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique('po_pt_po_type_code', 'uq_po_gen_param_po_type_code');
            $table->foreign('po_pt_inv_txn_code')->references('tt_txn_type_code')->on('im_stock_txn_type');
            $table->foreign('po_pt_cancel_inv_txn_code')->references('tt_txn_type_code')->on('im_stock_txn_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('po_gen_param');
    }
};
