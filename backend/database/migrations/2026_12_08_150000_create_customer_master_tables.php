<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_cust_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ct_cust_type', 12)->unique();
            $table->string('ct_cust_desc', 40)->nullable();
            $table->string('ct_cust_short', 30)->nullable();
            $table->string('ct_def_price_code', 20)->nullable();
            $table->string('ct_def_disc_code', 10)->nullable();
            $table->string('ct_cust_title', 20)->nullable();
            $table->integer('ct_cust_tolerance')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->foreign('ct_def_price_code')->references('ipc_code')->on('im_price_code');
            $table->foreign('ct_cust_title')->references('ct_cust_title_code')->on('gm_cust_title');
        });

        Schema::create('gm_cust_type_level2', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ct2_cust_type_1', 12);
            $table->string('ct2_cust_type_2', 30);
            $table->string('ct2_cust_desc', 40)->nullable();
            $table->string('ct2_cust_short', 30)->nullable();
            $table->string('ct2_onebill_flag', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['ct2_cust_type_1', 'ct2_cust_type_2'], 'uq_gm_cust_type_level2_type');
            $table->foreign('ct2_cust_type_1')->references('ct_cust_type')->on('gm_cust_type');
        });

        Schema::create('gm_cust_type_level3', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ct3_cust_type_1', 12);
            $table->string('ct3_cust_type_2', 30);
            $table->string('ct3_cust_type_3', 30);
            $table->string('ct3_cust_desc', 40)->nullable();
            $table->string('ct3_cust_short', 30)->nullable();
            $table->string('ct3_onebill_flag', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3'], 'uq_gm_cust_type_level3_type');
            $table->foreign(['ct3_cust_type_1', 'ct3_cust_type_2'], 'fk_gm_cust_type_level3_l2')
                ->references(['ct2_cust_type_1', 'ct2_cust_type_2'])
                ->on('gm_cust_type_level2');
        });

        Schema::create('gm_cust_type_level4', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ct4_cust_type_1', 12);
            $table->string('ct4_cust_type_2', 30);
            $table->string('ct4_cust_type_3', 30);
            $table->string('ct4_cust_type_4', 30);
            $table->string('ct4_cust_desc', 40)->nullable();
            $table->string('ct4_cust_short', 30)->nullable();
            $table->string('ct4_onebill_flag', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4'], 'uq_gm_cust_type_level4_type');
            $table->foreign(['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3'], 'fk_gm_cust_type_level4_l3')
                ->references(['ct3_cust_type_1', 'ct3_cust_type_2', 'ct3_cust_type_3'])
                ->on('gm_cust_type_level3');
        });

        Schema::create('gm_cust_type_level5', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ct5_cust_type_1', 12);
            $table->string('ct5_cust_type_2', 30);
            $table->string('ct5_cust_type_3', 30);
            $table->string('ct5_cust_type_4', 30);
            $table->string('ct5_cust_type_5', 30);
            $table->string('ct5_cust_desc', 40)->nullable();
            $table->string('ct5_cust_short', 30)->nullable();
            $table->string('ct5_onebill_flag', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4', 'ct5_cust_type_5'], 'uq_gm_cust_type_level5_type');
            $table->foreign(['ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4'], 'fk_gm_cust_type_level5_l4')
                ->references(['ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3', 'ct4_cust_type_4'])
                ->on('gm_cust_type_level4');
        });

        Schema::create('gm_cust_group', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('cg_cust_group', 10)->unique();
            $table->string('cg_cust_group_desc', 40)->nullable();
            $table->string('cg_cust_group_short', 30)->nullable();
            $table->string('cg_def_price_code', 20)->nullable();
            $table->string('cg_def_disc_code', 10)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->foreign('cg_def_price_code')->references('ipc_code')->on('im_price_code');
        });

        Schema::create('gm_cust_class', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('cc_cust_class_code', 10)->unique();
            $table->string('cc_cust_class_desc', 100)->nullable();
            $table->string('cc_cust_class_short', 30)->nullable();
            $table->float('cc_class_limt')->nullable();
            $table->string('cc_def_price_code', 20)->nullable();
            $table->string('cc_def_disc_code', 10)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->foreign('cc_def_price_code')->references('ipc_code')->on('im_price_code');
        });

        Schema::create('gm_cust_cat', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ctg_cust_type', 10)->unique();
            $table->string('ctg_cust_desc', 100)->nullable();
            $table->string('ctg_cust_short', 30)->nullable();
            $table->string('ctg_def_price_code', 20)->nullable();
            $table->string('ctg_def_disc_code', 10)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->foreign('ctg_def_price_code')->references('ipc_code')->on('im_price_code');
        });

        Schema::create('gm_cust_counter_type', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('cct_cust_counter_type', 10)->unique();
            $table->string('cct_cust_counter_type_desc', 40)->nullable();
            $table->string('cct_cust_counter_type_short', 30)->nullable();
            $table->string('cct_def_price_code', 20)->nullable();
            $table->string('cct_def_disc_code', 10)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->foreign('cct_def_price_code')->references('ipc_code')->on('im_price_code');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_cust_counter_type');
        Schema::dropIfExists('gm_cust_cat');
        Schema::dropIfExists('gm_cust_class');
        Schema::dropIfExists('gm_cust_group');
        Schema::dropIfExists('gm_cust_type_level5');
        Schema::dropIfExists('gm_cust_type_level4');
        Schema::dropIfExists('gm_cust_type_level3');
        Schema::dropIfExists('gm_cust_type_level2');
        Schema::dropIfExists('gm_cust_type');
    }
};
