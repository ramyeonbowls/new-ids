<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level4', function (Blueprint $t): void {
            $t->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $t->string('pl4_line_code', 16);
            $t->string('pl4_level2_code', 16);
            $t->string('pl4_level3_code', 16);
            $t->string('pl4_level4_code', 16);
            $t->string('pl4_desc', 30)->nullable();
            $t->string('pl4_long_desc', 30)->nullable();
            $t->string('pl4_competitor', 1)->nullable();
            $t->unique(['pl4_line_code', 'pl4_level2_code', 'pl4_level3_code', 'pl4_level4_code'], 'uq_im_prd_level4_code');
            $t->foreign(['pl4_line_code', 'pl4_level2_code', 'pl4_level3_code'])->references(['pl3_line_code', 'pl3_level2_code', 'pl3_level3_code'])->on('im_prd_level3');
            $t->foreignId('created_by')->constrained('users');
            $t->foreignId('updated_by')->nullable()->constrained('users');
            $t->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level4');
    }
};
