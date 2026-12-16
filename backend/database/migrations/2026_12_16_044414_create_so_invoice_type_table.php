<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('so_invoice_type', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));

            $table->string('sit_region', 20)->default('');
            $table->string('sit_entity', 20)->default('');
            $table->string('sit_branch', 20)->default('');
            $table->string('sit_division', 20)->nullable();
            $table->string('sit_departement', 20)->nullable();
            $table->string('sit_group_inv', 20)->nullable();
            $table->string('sit_invoice_type', 10);
            $table->string('sit_invoice_type_description', 30)->nullable();
            $table->char('sit_line_type', 1)->nullable();
            $table->char('sit_interface_to_gl', 1)->nullable();
            $table->char('sit_edit_header_allowed', 1)->nullable();
            $table->char('sit_edit_detail_allowed', 1)->nullable();
            $table->char('sit_manual_entry_allowed', 1)->nullable();
            $table->char('sit_interface_ar', 1)->default('N');

            $accountGroups = [
                'ar_account', 'gross_sal_ret_acc', 'disc_cash_acc', 'disc_distributor_acc', 'disc2_acc',
                'promo_line_acc', 'ppn_tax_acc', 'cogs_acc', 'inv_intransit_acc', 'credit_card_acc',
                'delivery_charge_acc', 'materai_charge_acc', 'others_charge_acc', 'udf_acc',
                'disc_principal_acc', 'expense_acc', 'ppn_cost2_acc', 'ppn_cost1_acc', 'disc_pp_acc',
            ];

            foreach ($accountGroups as $prefix) {
                $base = 'sit_'.$prefix;
                $table->string($base.'_major1', 5)->nullable();
                $table->string($base.'_major2', 5)->nullable();
                $table->string($base.'_minor', 5)->nullable();
                $table->string($base.'_analisys', 5)->nullable();
                $table->string($base.'_filler', 5)->nullable();
            }

            $table->char('sit_ar_account_type', 1)->nullable();
            $table->char('sit_gross_sal_ret_type', 1)->nullable();
            $table->char('sit_disc_cash_type', 1)->nullable();
            $table->char('sit_disc_distributor_type', 1)->nullable();
            $table->char('sit_disc2_type', 1)->nullable();
            $table->char('sit_promo_line_type', 1)->nullable();
            $table->char('sit_ppn_tax_type', 1)->nullable();
            $table->char('sit_cogs_type', 1)->nullable();
            $table->char('sit_inv_intransit_type', 1)->nullable();
            $table->char('sit_credit_card_type', 1)->nullable();
            $table->char('sit_delivery_charge_type', 1)->nullable();
            $table->char('sit_materai_charge_type', 1)->nullable();
            $table->char('sit_others_charge_type', 1)->nullable();
            $table->char('sit_udf_type', 1)->nullable();
            $table->char('sit_disc_principal_type', 1)->nullable();
            $table->char('sit_expense_type', 1)->nullable();
            $table->char('sit_ppn_cost2_type', 1)->nullable();
            $table->char('sit_ppn_cost1_type', 1)->nullable();
            $table->char('sit_disc_pp_type', 1)->nullable();

            $costCenters = [
                'gross_sal_ret', 'disc_cash', 'disc_distributor', 'disc2', 'promo_line',
                'ppn_tax', 'cogs', 'inv_intransit', 'credit_card', 'delivery_charge',
                'materai_charge', 'others_charge', 'udf', 'disc_principal', 'expense',
                'ppn_cost2', 'ppn_cost1', 'disc_pp',
            ];
            foreach ($costCenters as $prefix) {
                $table->string('sit_'.$prefix.'_cost_center', 10)->nullable();
            }

            $table->string('sit_user_define1', 30)->nullable();
            $table->string('sit_user_define2', 30)->nullable();

            $initialAccounts = [
                'ar_account', 'gross_sal_ret_acc', 'disc_cash_acc', 'disc_distributor_acc', 'disc2_acc',
                'promo_line_acc', 'ppn_tax_acc', 'cogs_acc', 'inv_intransit_acc', 'credit_card_acc',
                'delivery_charge_acc', 'materai_charge_acc', 'others_charge_acc', 'udf_acc',
                'disc_principal_acc', 'expense_acc', 'ppn_cost2_acc', 'ppn_cost1_acc', 'disc_pp_acc',
            ];
            foreach ($initialAccounts as $prefix) {
                $table->string('sit_'.$prefix.'_initial', 5)->nullable();
            }

            $table->char('sit_create_invreturn', 1)->default('N');

            $table->foreignId('created_by');
            $table->foreignId('updated_by')->nullable();
            $table->timestampsTz();

            $table->unique(['sit_region', 'sit_entity', 'sit_branch', 'sit_invoice_type'], 'uq_so_invoice_type_business_key');
            $table->foreign('created_by')->references('id')->on('users');
            $table->foreign('updated_by')->references('id')->on('users');

            $relations = [
                'ar_account' => 'ar_account',
                'gross_sal_ret_acc' => 'gross_sal_ret_account',
                'disc_cash_acc' => 'disc_cash_account',
                'disc_distributor_acc' => 'disc_distributor_account',
                'disc2_acc' => 'disc2_account',
                'promo_line_acc' => 'promo_line_account',
                'ppn_tax_acc' => 'ppn_tax_account',
                'cogs_acc' => 'cogs_account',
                'inv_intransit_acc' => 'inv_intransit_account',
                'credit_card_acc' => 'credit_card_account',
                'delivery_charge_acc' => 'delivery_charge_account',
                'materai_charge_acc' => 'materai_charge_account',
                'others_charge_acc' => 'others_charge_account',
                'udf_acc' => 'udf_account',
                'disc_principal_acc' => 'disc_principal_account',
                'expense_acc' => 'expense_account',
                'ppn_cost2_acc' => 'ppn_cost2_account',
                'ppn_cost1_acc' => 'ppn_cost1_account',
                'disc_pp_acc' => 'disc_pp_account',
            ];

            foreach ($relations as $prefix => $constraint) {
                $table->foreign([
                    'sit_'.$prefix.'_major1',
                    'sit_'.$prefix.'_major2',
                    'sit_'.$prefix.'_minor',
                    'sit_'.$prefix.'_analisys',
                ], 'fk_sit_'.$constraint)
                    ->references(['ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys'])
                    ->on('gl_account_description');
            }

            foreach ($costCenters as $prefix) {
                $table->foreign('sit_'.$prefix.'_cost_center', 'fk_sit_'.$prefix.'_cc')
                    ->references('msc_code')
                    ->on('gl_mst_cost_center');
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('so_invoice_type');
    }
};
