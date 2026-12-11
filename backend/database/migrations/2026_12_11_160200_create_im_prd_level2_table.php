<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level2', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('pl2_line_code', 16);
            $table->string('pl2_level2_code', 16);
            $table->string('pl2_desc', 20)->nullable();
            $table->string('pl2_long_desc', 30)->nullable();
            $table->string('pl2_competitor', 1)->default('NULL');
            $table->string('pl2_top_id', 5)->default('');
            $table->string('pl2_flag_promo', 1)->default('N');
            $table->unique(['pl2_line_code', 'pl2_level2_code'], 'uq_im_prd_level2_code');
            $table->foreign('pl2_line_code')->references('pl_prd_line_code')->on('im_prd_line');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level2');
    }
};
