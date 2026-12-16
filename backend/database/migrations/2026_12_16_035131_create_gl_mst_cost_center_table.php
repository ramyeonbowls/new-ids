<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gl_mst_cost_center', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('msc_code', 10)->unique();
            $table->string('msc_desc', 50)->nullable();
            $table->string('msc_depart', 25)->nullable();
            $table->string('msc_businis_area', 5)->nullable();
            $table->string('msc_curr_id', 5)->nullable();
            $table->string('msc_profit_center', 10)->nullable();
            $table->char('msc_status', 1)->nullable();
            $table->foreign('msc_curr_id')->references('cc_currency_code')->on('gm_currency');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gl_mst_cost_center');
    }
};
