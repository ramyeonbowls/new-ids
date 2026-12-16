<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ap_invoice_type', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('ait_type', 5);
            $table->string('ait_invoice_type', 5);
            $table->string('ait_description', 50)->nullable();
            $table->char('ait_interface_to_gl', 1)->nullable();
            $table->char('ait_edit_header_allowed', 1)->nullable();
            $table->char('ait_edit_detail_allowed', 1)->nullable();
            $table->char('ait_manual_entry_allow', 1)->nullable();

            $table->string('ait_ap_acc_entity_id', 2);
            $table->string('ait_ap_acc_branch_initial', 2)->nullable();
            $table->string('ait_ap_acc_division_id', 2)->nullable();
            $table->string('ait_ap_acc_department_id', 2)->nullable();
            $table->string('ait_ap_acc_major1', 2)->nullable();
            $table->string('ait_ap_acc_major2', 4)->nullable();
            $table->string('ait_ap_acc_minor', 3)->nullable();
            $table->string('ait_ap_acc_analisys', 2)->nullable();
            $table->string('ait_ap_acc_filler', 3)->nullable();
            $table->char('ait_ap_acc_line_type', 1)->nullable();

            $table->string('ait_dist_entity_id', 2)->nullable();
            $table->string('ait_dist_acc_branch_id', 2)->nullable();
            $table->string('ait_dist_acc_division_id', 2)->nullable();
            $table->string('ait_dist_acc_department_id', 2)->nullable();
            $table->string('ait_dist_acc_major1', 2)->nullable();
            $table->string('ait_dist_acc_major2', 4)->nullable();
            $table->string('ait_dist_acc_minor', 3)->nullable();
            $table->string('ait_dist_acc_analisys', 2)->nullable();
            $table->string('ait_dist_acc_filler', 3)->nullable();
            $table->char('ait_dist_acc_line_type', 1)->nullable();

            $table->string('ait_ppn_entity_id', 2)->nullable();
            $table->string('ait_ppn_acc_branch_id', 2)->nullable();
            $table->string('ait_ppn_acc_division_id', 2)->nullable();
            $table->string('ait_ppn_acc_department_id', 2)->nullable();
            $table->string('ait_ppn_acc_major1', 2)->nullable();
            $table->string('ait_ppn_acc_major2', 4)->nullable();
            $table->string('ait_ppn_acc_minor', 3)->nullable();
            $table->string('ait_ppn_acc_analisys', 2)->nullable();
            $table->string('ait_ppn_acc_filler', 3)->nullable();
            $table->char('ait_ap_ppn_acc_line_type', 1)->nullable();

            $table->char('ait_allow_receipt_greater', 1)->default('N');
            $table->char('ait_allow_receipt_less', 1)->default('N');
            $table->string('ait_ap_acc_region_id', 2)->nullable();

            $table->string('ait_disc_entity_id', 2)->nullable();
            $table->string('ait_disc_acc_branch_id', 2)->nullable();
            $table->string('ait_disc_acc_division_id', 2)->nullable();
            $table->string('ait_disc_acc_department_id', 2)->nullable();
            $table->string('ait_disc_acc_major1', 2)->nullable();
            $table->string('ait_disc_acc_major2', 4)->nullable();
            $table->string('ait_disc_acc_minor', 3)->nullable();
            $table->string('ait_disc_acc_analisys', 2)->nullable();
            $table->string('ait_disc_acc_filler', 3)->nullable();
            $table->char('ait_ap_disc_acc_line_type', 1)->nullable();

            $table->string('ait_oth_ppn_entity_id', 2)->nullable();
            $table->string('ait_oth_ppn_acc_branch_id', 2)->nullable();
            $table->string('ait_oth_ppn_acc_division_id', 2)->nullable();
            $table->string('ait_oth_ppn_acc_department_id', 2)->nullable();
            $table->string('ait_oth_ppn_acc_major1', 2)->nullable();
            $table->string('ait_oth_ppn_acc_major2', 4)->nullable();
            $table->string('ait_oth_ppn_acc_minor', 3)->nullable();
            $table->string('ait_oth_ppn_acc_analisys', 2)->nullable();
            $table->string('ait_oth_ppn_acc_filler', 3)->nullable();
            $table->char('ait_ap_oth_ppn_acc_line_type', 1)->nullable();

            $table->string('ait_var_acc_entity_id', 10)->nullable();
            $table->string('ait_var_acc_branch_id', 10)->nullable();
            $table->string('ait_var_acc_major1', 2)->nullable();
            $table->string('ait_var_acc_major2', 4)->nullable();
            $table->string('ait_var_acc_minor', 3)->nullable();
            $table->string('ait_var_acc_analisys', 2)->nullable();

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['ait_type', 'ait_invoice_type', 'ait_ap_acc_entity_id'], 'uq_ap_invoice_type_business_key');
            $table->foreign('ait_type')->references('aty_type')->on('ap_type');

            $relations = [
                'ap_acc' => 'ait_ap_acc',
                'dist_acc' => 'ait_dist_acc',
                'ppn_acc' => 'ait_ppn_acc',
                'disc_acc' => 'ait_disc_acc',
                'oth_ppn_acc' => 'ait_oth_ppn_acc',
                'var_acc' => 'ait_var_acc',
            ];

            foreach ($relations as $prefix => $fieldPrefix) {
                $table->foreign([
                    $fieldPrefix.'_major1',
                    $fieldPrefix.'_major2',
                    $fieldPrefix.'_minor',
                    $fieldPrefix.'_analisys',
                ], 'fk_ap_invoice_type_'.$prefix.'_account')
                    ->references(['ad_major1', 'ad_major2', 'ad_minor', 'ad_analisys'])
                    ->on('gl_account_description');
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ap_invoice_type');
    }
};
