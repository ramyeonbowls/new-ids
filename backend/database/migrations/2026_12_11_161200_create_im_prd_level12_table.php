<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('im_prd_level12', function (Blueprint $t): void {
            $t->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
            $cols = ['pl12_line_code', 'pl12_level2_code', 'pl12_level3_code', 'pl12_level4_code', 'pl12_level5_code', 'pl12_level6_code', 'pl12_level7_code', 'pl12_level8_code', 'pl12_level9_code', 'pl12_level10_code', 'pl12_level11_code', 'pl12_level12_code'];
            foreach ($cols as $c) {
                $t->string($c, 16);
            } foreach (['pl12_desc', 'pl12_long_desc', 'pl12_competitor'] as $c) {
                $t->string($c, 255)->nullable();
            } $t->unique($cols, 'uq_im_prd_level12_code');
            $t->foreign(array_slice($cols, 0, 11))->references(['pl11_line_code', 'pl11_level2_code', 'pl11_level3_code', 'pl11_level4_code', 'pl11_level5_code', 'pl11_level6_code', 'pl11_level7_code', 'pl11_level8_code', 'pl11_level9_code', 'pl11_level10_code', 'pl11_level11_code'])->on('im_prd_level11');
            $t->foreignId('created_by')->constrained('users');
            $t->foreignId('updated_by')->nullable()->constrained('users');
            $t->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('im_prd_level12');
    }
};
