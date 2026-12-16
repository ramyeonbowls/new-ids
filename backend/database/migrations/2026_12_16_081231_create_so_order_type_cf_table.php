<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('so_order_type_cf', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('otc_order_type', 5)->nullable();
            $table->string('otc_cust_type', 100)->nullable();
            $table->char('otc_cust_level', 1)->default('N');
            $table->char('otc_flag_appr', 1)->default('N');
            $table->char('otc_flag_ship', 1)->default('N');
            $table->char('otc_flag_pod', 1)->default('N');
            $table->char('otc_flag_invoice', 1)->default('N');

            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['otc_order_type', 'otc_cust_type'], 'uq_so_order_type_cf_order_type_cust_type');
            $table->foreign('otc_order_type')->references('ot_order_type')->on('so_order_type');
            $table->foreign('otc_cust_type')->references('ct_cust_type')->on('gm_cust_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('so_order_type_cf');
    }
};
