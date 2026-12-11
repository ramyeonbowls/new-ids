<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_line', function (Blueprint $table): void {
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $table->string('pl_prd_line_code', 16)->unique();
            $table->string('pl_prd_line_desc', 200)->nullable();
            $table->string('pl_prd_line_short', 100)->nullable();
            $table->string('pl_competitor_flag', 1)->nullable();
            $table->string('pl_glacc', 20)->nullable();
            $table->integer('pl_stock_level')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_line');
    }
};
