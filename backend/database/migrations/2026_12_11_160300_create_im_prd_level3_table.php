<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level3', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('pl3_line_code', 16);
            $table->string('pl3_level2_code', 16);
            $table->string('pl3_level3_code', 16);
            $table->string('pl3_desc', 30)->nullable();
            $table->string('pl3_long_desc', 30)->nullable();
            $table->string('pl3_competitor', 1)->nullable();
            $table->unique(['pl3_line_code', 'pl3_level2_code', 'pl3_level3_code'], 'uq_im_prd_level3_code');
            $table->foreign(['pl3_line_code', 'pl3_level2_code'])->references(['pl2_line_code', 'pl2_level2_code'])->on('im_prd_level2');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level3');
    }
};
