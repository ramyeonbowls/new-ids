<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level7', function (Blueprint $t): void {
            $t->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            for ($i = 2; $i <= 7; $i++) {
                $t->string("pl7_level{$i}_code", 16);
            } $t->string('pl7_line_code', 16);
            $t->string('pl7_desc', 255)->nullable();
            $t->string('pl7_long_desc', 255)->nullable();
            $t->string('pl7_competitor', 255)->nullable();
            $cols = ['pl7_line_code', 'pl7_level2_code', 'pl7_level3_code', 'pl7_level4_code', 'pl7_level5_code', 'pl7_level6_code', 'pl7_level7_code'];
            $t->unique($cols, 'uq_im_prd_level7_code');
            $t->foreign(array_slice($cols, 0, 6))->references(['pl6_line_code', 'pl6_level2_code', 'pl6_level3_code', 'pl6_level4_code', 'pl6_level5_code', 'pl6_level6_code'])->on('im_prd_level6');
            $t->foreignId('created_by')->constrained('users');
            $t->foreignId('updated_by')->nullable()->constrained('users');
            $t->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level7');
    }
};
