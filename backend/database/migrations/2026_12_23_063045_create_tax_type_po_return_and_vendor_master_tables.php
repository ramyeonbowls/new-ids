<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_tipe_pajak', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gmp_kode', 20)->unique('uq_gm_tipe_pajak_gmp_kode');
            $table->string('gmp_desc', 50)->nullable();
            $table->char('gmp_flag_use', 1)->nullable();
            $table->char('gmp_flag_group_sls', 1)->default('N');
            $table->char('gmp_flag_group_cndn', 1)->default('N');
            $table->char('gmp_flag_group_sample', 1)->default('N');
            $table->char('gmp_flag_exclude_ppn', 1)->default('N');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        Schema::create('gm_tipe_pajak_d', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gmpd_kode', 20);
            $table->string('gmpd_seq_no', 30);
            $table->string('gmpd_prefix', 20)->nullable();
            $table->decimal('gmpd_amt_to', 18, 0)->nullable();
            $table->decimal('gmpd_amt_from', 18, 0)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['gmpd_kode', 'gmpd_seq_no'], 'uq_gm_tipe_pajak_d_business');
            $table->foreign('gmpd_kode', 'fk_gmpd_tipe_pajak')->references('gmp_kode')->on('gm_tipe_pajak');
        });

        Schema::create('po_po_return_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('po_prt_po_type_code', 5)->unique('uq_po_po_return_type_code');
            $table->string('po_prt_description', 100)->nullable();
            $table->string('po_prt_status_key', 10)->nullable();
            foreach ([
                'po_prt_allow_sales_order', 'po_prt_allow_recommended_stock', 'po_prt_allow_purchase_requisition',
                'po_prt_allow_account_payable_interface', 'po_prt_allow_budget_control', 'po_prt_type_general',
                'po_prt_type_inventory', 'po_prt_type_non_inventory', 'po_prt_type_fixed_assets', 'po_prt_type_sundry',
                'po_prt_type_fob', 'po_prt_type_sfob', 'po_prt_type_cmt', 'po_prt_type_own_factory',
                'po_prt_linetype_inventory', 'po_prt_linetype_non_inventory', 'po_prt_linetype_fixed_assets',
                'po_prt_linetype_sundry', 'po_prt_linetype_message', 'po_prt_prompt_confirming_po',
                'po_prt_prompt_ship_via', 'po_prt_prompt_exim_charge', 'po_prt_prompt_term_payment',
                'po_prt_prompt_reference_text', 'po_prt_prompt_buyer', 'po_prt_prompt_promise_delivery_date',
                'po_prt_prompt_request_delivery_date', 'po_prt_prompt_tax', 'po_prt_prompt_project',
                'po_prt_prompt_requestor', 'po_prt_create_firm_order', 'po_prt_use_request_shipto',
                'po_prt_direct_order', 'po_prt_override_discount', 'po_prt_transfer_po', 'po_prt_add_transfer_so',
                'po_prt_po_to_pa', 'po_prt_edi_po',
            ] as $column) {
                $table->char($column, 1)->nullable();
            }
            $table->string('po_prt_po_txn_for_sundry', 3)->nullable();
            $table->string('po_prt_po_txn_for_non_inventory', 3)->nullable();
            $table->string('po_prt_inv_txn_code', 5)->nullable();
            $table->string('po_prt_recommended_stock_txn_code', 3)->nullable();
            $table->string('po_prt_sales_order_txn_code', 3)->nullable();
            $table->string('po_prt_purchase_requisition_txn_code', 3)->nullable();
            $table->string('po_prt_purchase_requisition_non_inventory', 3)->nullable();
            $table->string('po_prt_fixed_assets_txn_code', 3)->nullable();
            $table->string('po_prt_quality_control_txn_code', 3)->nullable();
            $table->string('po_prt_wh_loc_code', 5)->nullable();
            $table->string('po_prt_cancel_code', 5)->nullable();
            $table->string('po_prt_ap_invoice_type', 5)->nullable();
            $table->char('po_prt_allow_edit_disc', 1)->default('Y');
            $table->integer('po_prt_backdate_inmonth')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->foreign('po_prt_cancel_code', 'fk_po_return_cancel')->references('tt_txn_type_code')->on('im_stock_txn_type');
        });

        Schema::create('gm_vendor_master', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gvm_region_id', 20)->nullable();
            $table->string('gvm_entity_id', 20)->nullable();
            $table->string('gvm_branch_id', 20)->nullable();
            $table->string('gvm_vendor_code1', 7);
            $table->string('gvm_vendor_code2', 7)->nullable();
            $table->string('gvm_vendor_namekey', 8)->nullable();
            $table->string('gvm_vendor_short_desc', 10)->nullable();
            $table->string('gvm_vendor_name', 100)->nullable();
            $table->string('gvm_vendor_address1', 100)->nullable();
            $table->string('gvm_vendor_address2', 100)->nullable();
            $table->string('gvm_vendor_address3', 100)->nullable();
            $table->string('gvm_city', 30)->nullable();
            $table->string('gvm_zip_code', 10)->nullable();
            $table->string('gvm_country', 30)->nullable();
            $table->string('gvm_phone', 20)->nullable();
            $table->string('gvm_fax', 20)->nullable();
            $table->string('gvm_email', 30)->nullable();
            $table->string('gvm_contact_person', 50)->nullable();
            $table->string('gvm_languange', 20)->nullable();
            $table->string('gvm_category_code', 5)->nullable();
            $table->string('gvm_classification_code', 5)->nullable();
            $table->string('gvm_vendor_type', 3)->nullable();
            $table->string('gvm_buyer_code', 5)->nullable();
            $table->string('gvm_ship_via', 10)->nullable();
            $table->string('gvm_terms_code', 10)->nullable();
            $table->char('gvm_hold_payment', 1)->nullable();
            $table->string('gvm_pay_to_vendor_code1', 7)->nullable();
            $table->string('gvm_pay_to_vendor_code2', 3)->nullable();
            $table->char('gvm_buy_pay_code', 1)->nullable();
            $table->string('gvm_bank_code', 5)->nullable();
            $table->string('gvm_fob', 10)->nullable();
            $table->string('gvm_payment_method', 6)->nullable();
            $table->string('gvm_currency', 3)->nullable();
            $table->string('gvm_remark', 100)->nullable();
            $table->char('gvm_vendor_status', 1)->nullable();
            $table->char('gvm_class', 1)->nullable();
            $table->string('gvm_tax_id', 15)->nullable();
            $table->double('gvm_disc_pct')->nullable();
            $table->double('gvm_disc_amount')->nullable();
            $table->integer('gvm_lead_time')->nullable();
            $table->string('gvm_no_tipe_pjk', 20)->nullable();
            $table->string('gvm_tax_number', 50)->nullable();
            $table->string('gvm_po_type', 5)->nullable();
            $table->string('gvm_po_retur_type_good', 5)->nullable();
            $table->string('gvm_po_retur_type_hold', 5)->nullable();
            $table->string('gvm_po_retur_type_bad', 5)->nullable();
            $table->string('gvm_return_term', 20)->nullable();
            $table->decimal('gvm_dmg_allow', 20, 4)->nullable();
            $table->string('gvm_claim_promo', 20)->nullable();
            $table->string('gvm_oth_tax_code', 5)->nullable();
            $table->integer('gvm_target_doi')->nullable();
            $table->integer('gvm_standard_doi')->nullable();
            $table->string('gvm_tax_name', 100)->nullable();
            $table->string('gvm_tax_address1', 100)->nullable();
            $table->string('gvm_tax_address2', 100)->nullable();
            $table->string('gvm_tax_address3', 100)->nullable();
            $table->string('gvm_tax_address4', 100)->nullable();
            $table->string('gvm_tax_zip_code', 7)->nullable();
            $table->string('gvm_tax_city', 50)->nullable();
            $table->string('gvm_tax_proviency', 50)->nullable();
            $table->string('gvm_tax_country', 50)->nullable();
            $table->string('gvm_tax_phone', 50)->nullable();
            $table->string('gvm_tax_fax', 50)->nullable();
            $table->string('gvm_no_pkp', 30)->nullable();
            $table->date('gvm_tgl_pkp')->nullable();
            $table->string('gvm_tax_email', 50)->nullable();
            $table->date('gvm_contract_due_fr')->nullable();
            $table->date('gvm_contract_due_to')->nullable();
            $table->date('gvm_bank_gurantee_date')->nullable();
            $table->decimal('gvm_val_gurantee', 20, 4)->default(0);
            $table->char('gvm_one_active_pr', 1)->nullable();
            $table->string('gvm_dnp_base_disc', 2)->nullable();
            $table->char('gvm_credit_limit_flag', 1)->nullable();
            $table->decimal('gvm_credit_limit_amt', 20, 4)->nullable();
            $table->decimal('gvm_credit_limit_use', 20, 4)->nullable();
            $table->decimal('gvm_credit_limit_outstanding', 20, 4)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique('gvm_vendor_code1', 'uq_gm_vendor_master_vendor_code1');
            $table->foreign(['gvm_region_id', 'gvm_entity_id'], 'fk_vendor_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['gvm_region_id', 'gvm_entity_id', 'gvm_branch_id'], 'fk_vendor_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign('gvm_terms_code', 'fk_vendor_term')->references('gmt_term_id')->on('gm_term');
            $table->foreign('gvm_category_code', 'fk_vendor_category')->references('gvo_vendor_category_code')->on('gm_vendor_category');
            $table->foreign('gvm_classification_code', 'fk_vendor_classification')->references('gvc_vendor_class_code')->on('gm_vendor_classification');
            $table->foreign('gvm_vendor_type', 'fk_vendor_vendor_type')->references('gvt_vendor_type_code')->on('gm_vendor_type');
            $table->foreign('gvm_tax_id', 'fk_vendor_tax')->references('gt_tax_id')->on('gs_tax');
            $table->foreign('gvm_no_tipe_pjk', 'fk_vendor_tipe_pajak')->references('gmp_kode')->on('gm_tipe_pajak');
            $table->foreign('gvm_oth_tax_code', 'fk_vendor_other_tax')->references('gt_tax_id')->on('gs_tax');
            $table->foreign('gvm_po_type', 'fk_vendor_po_type')->references('po_pt_po_type_code')->on('po_gen_param');
            $table->foreign('gvm_po_retur_type_good', 'fk_vendor_return_good')->references('po_prt_po_type_code')->on('po_po_return_type');
            $table->foreign('gvm_po_retur_type_hold', 'fk_vendor_return_hold')->references('po_prt_po_type_code')->on('po_po_return_type');
            $table->foreign('gvm_po_retur_type_bad', 'fk_vendor_return_bad')->references('po_prt_po_type_code')->on('po_po_return_type');
        });

        Schema::create('gm_vendor_bank', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gvm_region_id', 20)->nullable();
            $table->string('gvm_entity_id', 20)->nullable();
            $table->string('gvm_branch_id', 20)->nullable();
            $table->string('gvm_vendor_code1', 7);
            $table->string('gvm_vendor_code2', 7);
            $table->integer('gvm_index');
            $table->string('gvm_bank_group', 50)->nullable();
            $table->string('gvm_bank_account_no', 30)->nullable();
            $table->string('gvm_bank_name', 30)->nullable();
            $table->string('gvm_bank_address', 50)->nullable();
            $table->string('gvm_bank_currency', 5)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['gvm_vendor_code1', 'gvm_vendor_code2', 'gvm_index'], 'uq_gm_vendor_bank_business');
            $table->foreign(['gvm_region_id', 'gvm_entity_id'], 'fk_vendor_bank_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['gvm_region_id', 'gvm_entity_id', 'gvm_branch_id'], 'fk_vendor_bank_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign('gvm_vendor_code1', 'fk_vendor_bank_vendor')->references('gvm_vendor_code1')->on('gm_vendor_master');
            $table->foreign('gvm_bank_currency', 'fk_vendor_bank_currency')->references('cc_currency_code')->on('gm_currency');
        });

        Schema::create('gm_vendor_product', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gvp_region_id', 20)->nullable();
            $table->string('gvp_entity_id', 20)->nullable();
            $table->string('gvp_branch_id', 20)->nullable();
            $table->string('gvp_vendor_code1', 7);
            $table->string('gvp_vendor_code2', 3);
            $table->string('gvp_prd_master_code', 16);
            $table->string('gvp_prd_grade', 2)->nullable();
            $table->string('gvp_prd_size', 3)->nullable();
            $table->string('gvp_vendor_item_code', 20)->nullable();
            $table->string('gvp_vendor_item_description', 100)->nullable();
            $table->decimal('gvp_disc_pct', 20, 4)->nullable();
            $table->decimal('gvp_disc_amt', 20, 4)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['gvp_vendor_code1', 'gvp_vendor_code2', 'gvp_prd_master_code'], 'uq_gm_vendor_product_business');
            $table->foreign(['gvp_region_id', 'gvp_entity_id'], 'fk_vendor_product_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['gvp_region_id', 'gvp_entity_id', 'gvp_branch_id'], 'fk_vendor_product_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign('gvp_vendor_code1', 'fk_vendor_product_vendor')->references('gvm_vendor_code1')->on('gm_vendor_master');
            $table->foreign('gvp_prd_master_code', 'fk_vendor_product_line')->references('pl_prd_line_code')->on('im_prd_line');
        });

        if (Schema::hasTable('cb_bank_group')) {
            Schema::table('cb_bank_group', function (Blueprint $table): void {
                $table->unique('bg_group_id', 'uq_cb_bank_group_id');
            });
        }

        Schema::create('gm_vendor_bank_guarantee', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('vbg_vendor_code1', 7);
            $table->string('vbg_vendor_code2', 7);
            $table->string('vbg_bank_id', 7);
            $table->string('vbg_account_no', 30)->nullable();
            $table->string('vbg_account_name', 100)->nullable();
            $table->string('vbg_desc', 255)->nullable();
            $table->date('vbg_guarantee_date')->nullable();
            $table->date('vbg_guarantee_due_date')->nullable();
            $table->decimal('vbg_guarantee_amt', 20, 4)->nullable();
            $table->char('vbg_active_flag', 1)->default('Y');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['vbg_vendor_code1', 'vbg_vendor_code2', 'vbg_bank_id'], 'uq_gm_vendor_bank_guarantee_business');
            $table->foreign('vbg_vendor_code1', 'fk_vendor_guarantee_vendor')->references('gvm_vendor_code1')->on('gm_vendor_master');
            $table->foreign('vbg_bank_id', 'fk_vendor_guarantee_bank')->references('bg_group_id')->on('cb_bank_group');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_vendor_bank_guarantee');
        Schema::dropIfExists('gm_vendor_product');
        Schema::dropIfExists('gm_vendor_bank');
        Schema::dropIfExists('gm_vendor_master');
        Schema::dropIfExists('po_po_return_type');
        Schema::dropIfExists('gm_tipe_pajak_d');
        Schema::dropIfExists('gm_tipe_pajak');
    }
};
