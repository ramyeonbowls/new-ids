<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level10', function (Blueprint $t): void {
            $t->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $cols = ['pl10_line_code', 'pl10_level2_code', 'pl10_level3_code', 'pl10_level4_code', 'pl10_level5_code', 'pl10_level6_code', 'pl10_level7_code', 'pl10_level8_code', 'pl10_level9_code', 'pl10_level10_code'];
            foreach ($cols as $c) {
                $t->string($c, 16);
            } foreach (['pl10_desc', 'pl10_long_desc', 'pl10_competitor'] as $c) {
                $t->string($c, 255)->nullable();
            } $t->unique($cols, 'uq_im_prd_level10_code');
            $t->foreign(array_slice($cols, 0, 9))->references(['pl9_line_code', 'pl9_level2_code', 'pl9_level3_code', 'pl9_level4_code', 'pl9_level5_code', 'pl9_level6_code', 'pl9_level7_code', 'pl9_level8_code', 'pl9_level9_code'])->on('im_prd_level9');
            $t->foreignId('created_by')->constrained('users');
            $t->foreignId('updated_by')->nullable()->constrained('users');
            $t->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level10');
    }
};
