<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_wh_loc', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('wh_region', 20);
            $table->string('wh_entity', 20);
            $table->string('wh_branch_id', 20);
            $table->string('wh_loc_id1', 20);
            $table->string('wh_loc_id2', 20);
            $table->string('wh_loc_name', 50)->nullable();
            $table->string('wh_loc_short', 30)->nullable();
            $table->string('wh_loc_remark', 30)->nullable();
            $table->string('wh_loc_addr1', 50)->nullable();
            $table->string('wh_loc_addr2', 50)->nullable();
            $table->string('wh_loc_addr3', 50)->nullable();
            $table->string('wh_loc_addr4', 50)->nullable();
            $table->string('wh_zip_code', 5)->nullable();
            $table->string('wh_city', 15)->nullable();
            $table->string('wh_province', 15)->nullable();
            $table->string('wh_district', 15)->nullable();
            $table->string('wh_village', 15)->nullable();
            $table->string('wh_loc_phone', 15)->nullable();
            $table->string('wh_loc_fax', 15)->nullable();
            $table->string('wh_loc_email', 100)->nullable();
            $table->string('wh_loc_manager', 30)->nullable();
            $table->string('wh_loc_contact_person1', 30)->nullable();
            $table->string('wh_loc_cp1_title', 20)->nullable();
            $table->string('wh_loc_type', 9)->default('0');
            $table->string('wh_loc_flag_ship', 1)->nullable();
            $table->string('wh_loc_flag_rec_po', 1)->nullable();
            $table->string('wh_loc_flag_rec_non_po', 1)->nullable();
            $table->string('wh_loc_flag_physical', 1)->nullable();
            $table->string('wh_loc_flag_manual_txn_entry', 1)->nullable();
            $table->string('wh_loc_flag_transfer', 1)->nullable();
            $table->string('wh_flag_minus_onhand', 1)->nullable();
            $table->string('wh_loc_transit_id1', 20)->nullable();
            $table->string('wh_loc_transit_id2', 20)->nullable();
            $table->string('wh_loc_damage_id1', 20)->nullable();
            $table->string('wh_loc_damage_id2', 20)->nullable();
            $table->date('wh_loc_txn_date')->nullable();
            $table->string('wh_loc_week_closing', 2)->nullable();
            $table->string('wh_loc_month_closing', 2)->nullable();
            $table->string('wh_loc_year_closing', 4)->nullable();
            $table->string('wh_loc_flag_disposal', 1)->default('N');
            $table->string('wh_flag_closing', 1)->default('N');
            $table->unique(['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2'], 'uq_im_wh_loc_business_key');
            $table->foreign('wh_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['wh_region', 'wh_entity'], 'fk_im_wh_loc_entity')->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['wh_region', 'wh_entity', 'wh_branch_id'], 'fk_im_wh_loc_branch')->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign('wh_loc_type')->references('wt_type_id')->on('im_wh_loc_type');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_wh_loc');
    }
};
