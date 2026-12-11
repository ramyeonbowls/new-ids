<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level6', function (Blueprint $t): void {
            $t->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            foreach (['line', 'level2', 'level3', 'level4', 'level5', 'level6'] as $n) {
                $t->string("pl6_{$n}_code", 16);
            } $t->string('pl6_desc', 20)->nullable();
            $t->string('pl6_long_desc', 30)->nullable();
            $t->string('pl6_competitor', 1)->nullable();
            $t->unique(['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code', 'pl6_level6_code'], 'uq_im_prd_level6_code');
            $t->foreign(['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code'])->references(['pl5_line_code', 'pl5_level2_code', 'pl5_level3_code', 'pl5_level4_code', 'pl5_level5_code'])->on('im_prd_level5');
            $t->foreignId('created_by')->constrained('users');
            $t->foreignId('updated_by')->nullable()->constrained('users');
            $t->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level6');
    }
};
