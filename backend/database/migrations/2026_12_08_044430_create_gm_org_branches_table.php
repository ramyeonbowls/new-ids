<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_org_branch', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('br_region', 20);
            $table->string('br_entity', 20);
            $table->string('br_branch_id', 20);
            $table->string('br_branch_desc', 30)->nullable();
            $table->string('br_branch_short', 50)->nullable();
            $table->string('br_branch_add_1', 225)->nullable();
            $table->string('br_branch_add_2', 100)->nullable();
            $table->string('br_branch_add_3', 100)->nullable();
            $table->string('br_city', 50)->nullable();
            $table->string('br_postal_code', 5)->nullable();
            $table->string('br_branch_phone', 20)->nullable();
            $table->string('br_branch_fax', 20)->nullable();
            $table->string('br_branch_email', 50)->nullable();
            $table->string('br_branch_manager', 20)->nullable();
            $table->string('br_branch_admin_head', 20)->nullable();
            $table->string('br_branch_contact_person1', 20)->nullable();
            $table->string('br_branch_cp1_title', 15)->nullable();
            $table->string('br_branch_contact_person2', 20)->nullable();
            $table->string('br_branch_cp2_title1', 15)->nullable();
            $table->string('br_pkp', 1)->nullable();
            $table->string('br_branch_npwp', 30)->nullable();
            $table->string('br_branch_no_pengukuhan_pkp', 30)->nullable();
            $table->date('br_branch_date_pengukuhan_pkp')->nullable();
            $table->string('br_branch_user_define1', 100)->nullable();
            $table->string('br_branch_user_define2', 100)->nullable();
            $table->integer('br_last_sequence1')->nullable();
            $table->integer('br_last_sequence2')->nullable();
            $table->string('br_min_seq_no', 9)->nullable();
            $table->string('br_max_seq_no', 9)->nullable();
            $table->string('br_gl_entity_initial', 5)->nullable();
            $table->string('br_branch_initial', 5)->nullable();
            $table->string('br_branch_tax_invoice_no', 50)->nullable();
            $table->string('br_remarks', 255)->nullable();
            $table->string('br_pin', 25)->nullable();
            $table->string('br_lat', 25)->nullable();
            $table->string('br_lng', 25)->nullable();
            $table->string('br_branch_txt', 10)->nullable();
            $table->string('br_email_alert', 50)->nullable();
            $table->string('br_main_branch_flag', 1)->default('N');
            $table->string('br_depo_flag', 1)->default('N');
            $table->string('br_branch_user_define3', 100)->nullable();
            $table->string('br_branch_user_define4', 100)->nullable();
            $table->string('br_branch_user_define5', 100)->nullable();
            $table->string('br_branch_user_define6', 100)->nullable();
            $table->string('br_branch_xap_sp', 30)->nullable();
            $table->string('br_branch_xap_bp', 30)->nullable();
            $table->string('br_branch_xap_py', 30)->nullable();
            $table->string('br_branch_xap_sh', 30)->nullable();
            $table->string('br_active_flag', 1)->nullable();
            $table->string('br_nitku', 30)->nullable();
            $table->string('br_rekening1', 30)->nullable();
            $table->string('br_rekening1_desc', 100)->nullable();
            $table->string('br_rekening2', 30)->nullable();
            $table->string('br_rekening2_desc', 100)->nullable();
            $table->string('br_rekening3', 30)->nullable();
            $table->string('br_rekening3_desc', 100)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['br_region', 'br_entity', 'br_branch_id'], 'uq_gm_org_branch_region_entity_branch');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_org_branch');
    }
};
