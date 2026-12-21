<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_wh_loc_security', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->foreignId('ws_user_id')->constrained('users');
            $table->string('ws_loc_region', 20);
            $table->string('ws_loc_entity', 20);
            $table->string('ws_loc_branch', 20);
            $table->string('ws_loc_id1', 20);
            $table->string('ws_loc_id2', 20);
            $table->char('ws_input_txn_allow', 1)->nullable();
            $table->char('ws_transfer_txn_allow', 1)->nullable();
            $table->char('ws_initial_physical', 1)->default('Y');
            $table->char('ws_release_physical', 1)->nullable();
            $table->char('ws_shipment_entry', 1)->nullable();
            $table->char('ws_receipt_entry', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique([
                'ws_user_id', 'ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2',
            ], 'uq_im_wh_loc_security_business_key');
            $table->foreign('ws_loc_region')->references('rg_region_code')->on('gm_org_region');
            $table->foreign(['ws_loc_region', 'ws_loc_entity'])->references(['ge_region_id', 'ge_entity_id'])->on('gm_org_entity');
            $table->foreign(['ws_loc_region', 'ws_loc_entity', 'ws_loc_branch'])->references(['br_region', 'br_entity', 'br_branch_id'])->on('gm_org_branch');
            $table->foreign(['ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2'])->references(['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2'])->on('im_wh_loc');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_wh_loc_security');
    }
};
