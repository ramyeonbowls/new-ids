<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ar_general_parameter', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gp_entity', 20)->default('');
            $table->string('gp_branch', 20)->default('');
            $table->string('gp_division', 20)->nullable();

            $table->string('gp_ar_gl_entity', 20)->nullable();
            $table->string('gp_ar_gl_branch', 20)->nullable();
            $table->string('gp_ar_gl_division', 2)->nullable();
            $table->string('gp_ar_gl_department', 2)->nullable();
            $table->string('gp_ar_gl_major1', 2)->nullable();
            $table->string('gp_ar_gl_major2', 4)->nullable();
            $table->string('gp_ar_gl_minor', 3)->nullable();
            $table->string('gp_ar_gl_analisys', 2)->nullable();
            $table->string('gp_ar_gl_filler', 3)->nullable();

            $table->string('gp_disc_gl_entity', 2)->nullable();
            $table->string('gp_disc_gl_branch', 2)->nullable();
            $table->string('gp_disc_gl_division', 2)->nullable();
            $table->string('gp_disc_gl_department', 2)->nullable();
            $table->string('gp_disc_gl_major1', 2)->nullable();
            $table->string('gp_disc_gl_major2', 4)->nullable();
            $table->string('gp_disc_gl_minor', 3)->nullable();
            $table->string('gp_disc_gl_analisys', 2)->nullable();
            $table->string('gp_disc_gl_filler', 3)->nullable();

            $table->string('gp_inc_coll_entity', 2)->nullable();
            $table->string('gp_inc_coll_branch', 2)->nullable();
            $table->string('gp_inc_coll_division', 2)->nullable();
            $table->string('gp_inc_coll_department', 2)->nullable();
            $table->string('gp_inc_coll_major1', 2)->nullable();
            $table->string('gp_inc_coll_major2', 4)->nullable();
            $table->string('gp_inc_coll_minor', 3)->nullable();
            $table->string('gp_inc_coll_analisys', 2)->nullable();
            $table->string('gp_inc_coll_filler', 3)->nullable();

            $table->string('gp_profit_rate_entity', 2)->nullable();
            $table->string('gp_profit_rate_branch', 2)->nullable();
            $table->string('gp_profit_rate_division', 2)->nullable();
            $table->string('gp_profit_rate_department', 2)->nullable();
            $table->string('gp_profit_rate_major1', 2)->nullable();
            $table->string('gp_profit_rate_major2', 4)->nullable();
            $table->string('gp_profit_rate_minor', 3)->nullable();
            $table->string('gp_profit_rate_analisys', 2)->nullable();
            $table->string('gp_profit_rate_filler', 3)->nullable();

            $table->string('gp_lost_rate_entity', 2)->nullable();
            $table->string('gp_lost_rate_branch', 2)->nullable();
            $table->string('gp_lost_rate_division', 2)->nullable();
            $table->string('gp_lost_rate_department', 2)->nullable();
            $table->string('gp_lost_rate_major1', 2)->nullable();
            $table->string('gp_lost_rate_major2', 4)->nullable();
            $table->string('gp_lost_rate_minor', 3)->nullable();
            $table->string('gp_lost_rate_analisys', 2)->nullable();
            $table->string('gp_lost_rate_filler', 3)->nullable();

            $table->string('gp_ar_write_gl_entity', 2)->nullable();
            $table->string('gp_ar_write_gl_branch', 2)->nullable();
            $table->string('gp_ar_write_gl_division', 2)->nullable();
            $table->string('gp_ar_write_gl_department', 2)->nullable();
            $table->string('gp_ar_write_gl_major1', 2)->nullable();
            $table->string('gp_ar_write_gl_major2', 4)->nullable();
            $table->string('gp_ar_write_gl_minor', 3)->nullable();
            $table->string('gp_ar_write_gl_analisys', 2)->nullable();
            $table->string('gp_ar_write_gl_filler', 3)->nullable();

            $table->string('gp_ar_clear_gl_entity', 2)->nullable();
            $table->string('gp_ar_clear_gl_branch', 2)->nullable();
            $table->string('gp_ar_clear_gl_division', 2)->nullable();
            $table->string('gp_ar_clear_gl_department', 2)->nullable();
            $table->string('gp_ar_clear_gl_major1', 2)->nullable();
            $table->string('gp_ar_clear_gl_major2', 4)->nullable();
            $table->string('gp_ar_clear_gl_minor', 3)->nullable();
            $table->string('gp_ar_clear_gl_analisys', 2)->nullable();
            $table->string('gp_ar_clear_gl_filler', 3)->nullable();

            $table->string('gp_ar_charges_gl_entity', 2)->nullable()->default('');
            $table->string('gp_ar_charges_gl_branch', 10)->nullable()->default('');
            $table->string('gp_ar_charges_gl_division', 2)->nullable()->default('');
            $table->string('gp_ar_charges_gl_department', 2)->nullable()->default('');
            $table->string('gp_ar_charges_gl_major1', 2)->nullable();
            $table->string('gp_ar_charges_gl_major2', 4)->nullable();
            $table->string('gp_ar_charges_gl_minor', 3)->nullable();
            $table->string('gp_ar_charges_gl_analisys', 2)->nullable();
            $table->string('gp_ar_charges_gl_filler', 3)->nullable()->default('');

            $table->string('gp_vt_for_incentive_payment', 7)->nullable();
            $table->string('gp_vt_for_commision_payment', 7)->nullable();
            $table->string('gp_vt_for_um_receipt', 7)->nullable();
            $table->string('gp_vt_for_collection_receipt', 7)->nullable();
            $table->decimal('gp_max_write_off_amount', 18, 0)->nullable();
            $table->string('gp_batch_source', 3)->nullable();
            $table->string('gp_journal_type', 3)->nullable();

            $table->string('gp_ar_stamp_entity', 2)->nullable();
            $table->string('gp_ar_stamp_branch', 2)->nullable();
            $table->string('gp_ar_stamp_division', 2)->nullable();
            $table->string('gp_ar_stamp_department', 2)->nullable();
            $table->string('gp_ar_stamp_major1', 2)->nullable();
            $table->string('gp_ar_stamp_major2', 4)->nullable();
            $table->string('gp_ar_stamp_minor', 3)->nullable();
            $table->string('gp_ar_stamp_analisys', 2)->nullable();
            $table->string('gp_ar_stamp_filler', 3)->nullable();

            $table->string('gp_ar_other_entity', 2)->nullable();
            $table->string('gp_ar_other_branch', 2)->nullable();
            $table->string('gp_ar_other_division', 2)->nullable();
            $table->string('gp_ar_other_department', 2)->nullable();
            $table->string('gp_ar_other_major1', 2)->nullable();
            $table->string('gp_ar_other_major2', 4)->nullable();
            $table->string('gp_ar_other_minor', 3)->nullable();
            $table->string('gp_ar_other_analisys', 2)->nullable();
            $table->string('gp_ar_other_filler', 3)->nullable();

            $table->string('gp_disc_gl_cc_code', 10)->nullable()->default('');
            $table->string('gp_inc_coll_cc_code', 10)->nullable()->default('');
            $table->string('gp_ar_write_gl_cc_code', 10)->nullable()->default('');
            $table->string('gp_ar_clear_gl_cc_code', 10)->nullable()->default('');
            $table->string('gp_profit_rate_cc_code', 10)->nullable()->default('');
            $table->string('gp_lost_rate_cc_code', 10)->nullable()->default('');
            $table->string('gp_ar_charges_gl_cc_code', 10)->nullable()->default('');
            $table->string('gp_ar_stamp_cc_code', 10)->nullable()->default('');
            $table->string('gp_ar_other_cc_code', 10)->nullable()->default('');
            $table->string('gp_region', 20)->nullable()->default('');

            $table->decimal('gp_max_diff_decimal', 18, 2)->nullable()->default(0);
            $table->string('gp_max_diff_flag', 1)->nullable()->default('N');
            $table->decimal('gp_max_pay_decimal', 18, 2)->nullable()->default(0);
            $table->string('gp_max_pay_flag', 1)->nullable()->default('N');

            $table->string('gp_downpay_entity', 10)->nullable();
            $table->string('gp_downpay_branch', 10)->nullable();
            $table->string('gp_downpay_major1', 2)->nullable();
            $table->string('gp_downpay_major2', 4)->nullable();
            $table->string('gp_downpay_minor', 3)->nullable();
            $table->string('gp_downpay_analisys', 2)->nullable();

            $table->string('gp_girorcp_entity', 10)->nullable();
            $table->string('gp_girorcp_branch', 10)->nullable();
            $table->string('gp_girorcp_major1', 2)->nullable();
            $table->string('gp_girorcp_major2', 4)->nullable();
            $table->string('gp_girorcp_minor', 3)->nullable();
            $table->string('gp_girorcp_analisys', 2)->nullable();

            $table->decimal('gp_max_oth_decimal', 18, 2)->nullable()->default(0);
            $table->string('gp_max_oth_flag', 1)->nullable()->default('N');

            $table->string('gp_bt_entity', 10)->nullable();
            $table->string('gp_bt_branch', 10)->nullable();
            $table->string('gp_bt_major1', 2)->nullable();
            $table->string('gp_bt_major2', 4)->nullable();
            $table->string('gp_bt_minor', 3)->nullable();
            $table->string('gp_bt_analisys', 2)->nullable();

            $table->string('gp_titipan_entity', 10)->nullable();
            $table->string('gp_titipan_branch', 10)->nullable();
            $table->string('gp_titipan_major1', 2)->nullable();
            $table->string('gp_titipan_major2', 4)->nullable();
            $table->string('gp_titipan_minor', 3)->nullable();
            $table->string('gp_titipan_analisys', 2)->nullable();

            $table->string('gp_ar_from_dth', 1)->nullable()->default('N');

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['gp_entity', 'gp_branch'], 'uq_ar_general_parameter_entity_branch');

            $table->foreign('gp_vt_for_incentive_payment', 'fk_ar_general_parameter_vt_incentive')
                ->references('cb_voucher_type_id')->on('cb_voucher_type');
            $table->foreign('gp_vt_for_commision_payment', 'fk_ar_general_parameter_vt_commision')
                ->references('cb_voucher_type_id')->on('cb_voucher_type');
            $table->foreign('gp_vt_for_um_receipt', 'fk_ar_general_parameter_vt_um_receipt')
                ->references('cb_voucher_type_id')->on('cb_voucher_type');
            $table->foreign('gp_vt_for_collection_receipt', 'fk_ar_general_parameter_vt_collection')
                ->references('cb_voucher_type_id')->on('cb_voucher_type');
            $table->foreign('gp_batch_source', 'fk_ar_general_parameter_batch_source')
                ->references('bsc_batch_source')->on('gl_batch_source_codes');
            $table->foreign('gp_journal_type', 'fk_ar_general_parameter_journal_type')
                ->references('jtc_journal_type')->on('gl_journal_type_codes');

            $accounts = [
                'ar_gl' => 'gp_ar_gl',
                'disc_gl' => 'gp_disc_gl',
                'inc_coll' => 'gp_inc_coll',
                'profit_rate' => 'gp_profit_rate',
                'lost_rate' => 'gp_lost_rate',
                'ar_write_gl' => 'gp_ar_write_gl',
                'ar_clear_gl' => 'gp_ar_clear_gl',
                'ar_charges_gl' => 'gp_ar_charges_gl',
                'ar_stamp' => 'gp_ar_stamp',
                'ar_other' => 'gp_ar_other',
                'downpay' => 'gp_downpay',
                'girorcp' => 'gp_girorcp',
                'bt' => 'gp_bt',
                'titipan' => 'gp_titipan',
            ];

            foreach ($accounts as $name => $prefix) {
                $table->foreign(
                    [$prefix.'_major1', $prefix.'_major2', $prefix.'_minor', $prefix.'_analisys'],
                    'fk_ar_general_parameter_'.$name,
                )->references(['ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys'])->on('gl_account_description');
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ar_general_parameter');
    }
};
