<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Foreign key columns use the referenced column's length, as SQL Server requires.
    public function up(): void
    {
        Schema::create('im_prd_master', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('prm_region', 20)->nullable();
            $table->string('prm_entity', 20)->nullable();
            $table->string('prm_branch', 20)->nullable();
            $table->string('prm_prd_line_code', 16)->nullable();
            $table->string('prm_prd_master_code', 25)->unique('uq_im_prd_master_code');
            $this->strings($table, [
                'prm_prd_grade' => 5, 'prm_prd_size' => 5, 'prm_prd_collor_code' => 5, 'prm_prd_model_code' => 5,
                'prm_prd_short_desc' => 50, 'prm_prd_long_desc' => 100, 'prm_mfg_code' => 5,
            ]);
            $table->date('prm_mfg_periode_mm_yy')->nullable();
            $this->strings($table, [
                'prm_prd_active_flag' => 1, 'prm_prd_type' => 1, 'prm_prd_status' => 1, 'prm_prd_tax_code' => 5,
                'prm_raw_mat_used_code' => 5, 'prm_default_disc_code' => 5,
                'prm_prd_um_1' => 6, 'prm_prd_um_2' => 6, 'prm_prd_um_3' => 6,
            ]);
            $table->string('prm_conversion_2', 6)->nullable()->default('1');
            $table->string('prm_conversion_3', 6)->nullable()->default('1');
            $table->decimal('prm_unit_weight_gr', 20, 4)->nullable();
            $table->decimal('prm_unit_volume_cm3', 20, 4)->nullable();
            $table->decimal('prm_unit_volume_lt', 20, 4)->nullable();
            $table->string('prm_non_stock_flag', 1)->nullable()->default('N');
            $this->strings($table, [
                'prm_wh_control_flag' => 1, 'prm_tech_constrain_flag' => 1, 'prm_serial_number_flag' => 1, 'prm_sex' => 1,
                'prm_trend' => 5, 'prm_season' => 5, 'prm_process_code' => 5, 'prm_pack_size' => 5, 'prm_pack_type' => 5,
                'prm_report_name1' => 50, 'prm_report_name2' => 50, 'prm_report_name3' => 50,
                'prm_report_name4' => 50, 'prm_report_name5' => 50,
            ]);
            $table->double('prm_rpp')->nullable();
            $table->double('prm_hpp')->nullable();
            $this->strings($table, [
                'prm_min_item' => 3, 'prm_barcode' => 20, 'prm_ob_formula' => 1, 'prm_ob_round_flag' => 1,
                'prm_min_stock_qty' => 9, 'prm_safety_stock_qty' => 9, 'prm_max_stock_qty' => 9,
                'prm_batch_flaq' => 1, 'prm_min_rem_sled' => 3, 'prm_period_ind' => 1,
            ]);
            $table->string('prm_prd_promo_flag', 1)->nullable()->default('N');
            $this->strings($table, ['prm_prd_cust_flag' => 1, 'prm_prd_um_4' => 6, 'prm_prd_um_5' => 6]);
            $table->string('prm_conversion_4', 3)->nullable()->default('1');
            $table->string('prm_conversion_5', 3)->nullable()->default('1');
            $table->string('prm_prd_oth_tax_code', 5)->nullable();
            foreach ([1 => 'N', 2 => 'Y', 3 => 'N', 4 => 'N', 5 => 'N'] as $unit => $default) {
                $table->string("prm_fillable_um{$unit}_flag", 1)->nullable()->default($default);
            }
            $this->strings($table, [
                'prm_vendor_code1' => 7, 'prm_vendor_code2' => 7, 'prm_med_exist_flag' => 1, 'prm_top' => 5,
                'prm_timely_payment' => 1, 'prm_flag_bundling' => 1, 'prm_flag_relaunch' => 1, 'prm_parent_code' => 30,
            ]);
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->foreign('prm_region', 'fk_im_prd_master_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['prm_region', 'prm_entity'], 'fk_im_prd_master_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['prm_region', 'prm_entity', 'prm_branch'], 'fk_im_prd_master_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign(['prm_vendor_code1', 'prm_vendor_code2'], 'fk_im_prd_master_vendor')->references(['gvm_vendor_code1', 'gvm_vendor_code2'])->on('gm_vendor_master');
            foreach ([
                'tax' => ['prm_prd_tax_code', 'gs_tax', 'gt_tax_id'],
                'other_tax' => ['prm_prd_oth_tax_code', 'gs_tax', 'gt_tax_id'],
                'model' => ['prm_prd_model_code', 'im_prd_model', 'ipm_model_code'],
                'term' => ['prm_top', 'gm_term', 'gmt_term_id'],
                // The legacy form stores the UOM code; im_prd_measure.pmc_unit_code is the non-unique tax unit.
                'um1' => ['prm_prd_um_1', 'im_prd_measure', 'pmc_uom_code'],
                'um2' => ['prm_prd_um_2', 'im_prd_measure', 'pmc_uom_code'],
                'um3' => ['prm_prd_um_3', 'im_prd_measure', 'pmc_uom_code'],
                'um4' => ['prm_prd_um_4', 'im_prd_measure', 'pmc_uom_code'],
                'um5' => ['prm_prd_um_5', 'im_prd_measure', 'pmc_uom_code'],
                'pack_size' => ['prm_pack_size', 'im_prd_pack_size', 'ips_size_code'],
                'pack_type' => ['prm_pack_type', 'im_prd_pack_type', 'ipt_type_code'],
                'season' => ['prm_season', 'im_prd_season', 'ipn_season_code'],
            ] as $name => [$column, $on, $references]) {
                $table->foreign($column, "fk_im_prd_master_{$name}")->references($references)->on($on);
            }
        });

        Schema::create('im_prd_master_d1', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('prmd1_line', 16);
            foreach (range(2, 12) as $level) {
                $table->string("prmd1_level{$level}", 16)->nullable();
            }
            $table->string('prmd1_prd_code', 25);
            $table->string('prmd1_vendor_code1', 7)->nullable();
            $table->string('prmd1_vendor_code2', 7)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['prmd1_line', 'prmd1_prd_code'], 'uq_im_prd_master_d1_business_key');
            $table->foreign('prmd1_prd_code', 'fk_im_prd_master_d1_product')->references('prm_prd_master_code')->on('im_prd_master');
            $table->foreign(['prmd1_vendor_code1', 'prmd1_vendor_code2'], 'fk_im_prd_master_d1_vendor')->references(['gvm_vendor_code1', 'gvm_vendor_code2'])->on('gm_vendor_master');
            $table->foreign('prmd1_line', 'fk_im_prd_master_d1_line')->references('pl_prd_line_code')->on('im_prd_line');
            foreach (range(2, 12) as $level) {
                $parents = $level > 2 ? range(2, $level) : [2];
                $table->foreign(
                    ['prmd1_line', ...array_map(fn (int $n): string => "prmd1_level{$n}", $parents)],
                    "fk_im_prd_master_d1_level{$level}",
                )->references([
                    "pl{$level}_line_code",
                    ...array_map(fn (int $n): string => "pl{$level}_level{$n}_code", $parents),
                ])->on("im_prd_level{$level}");
            }
        });

        // Not in the task DDL: stores the legacy "Product Bundling" tab (save.php).
        Schema::create('im_prd_master_bundling', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('prmb_prd_bundling_code', 25);
            $table->string('prmb_product_code', 25);
            $table->integer('prmb_seq');
            $table->decimal('prmb_prd_bundling_qty', 20, 4);
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['prmb_prd_bundling_code', 'prmb_product_code'], 'uq_im_prd_master_bundling_key');
            $table->foreign('prmb_prd_bundling_code', 'fk_im_prd_master_bundling_parent')->references('prm_prd_master_code')->on('im_prd_master');
            $table->foreign('prmb_product_code', 'fk_im_prd_master_bundling_item')->references('prm_prd_master_code')->on('im_prd_master');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_master_bundling');
        Schema::dropIfExists('im_prd_master_d1');
        Schema::dropIfExists('im_prd_master');
    }

    /** @param array<string, int> $columns name => length */
    private function strings(Blueprint $table, array $columns): void
    {
        foreach ($columns as $name => $length) {
            $table->string($name, $length)->nullable();
        }
    }
};
