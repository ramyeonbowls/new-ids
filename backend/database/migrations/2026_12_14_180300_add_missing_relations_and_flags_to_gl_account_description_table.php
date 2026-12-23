<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('gl_account_description', function (Blueprint $table): void {
            $table->string('ad_usage', 3)->nullable()->change();
            $table->timestampTz('ad_create_date')->nullable();
            $table->string('ad_user_id', 30)->nullable();
            $table->string('coa_cct', 1)->nullable();
            $table->string('coa_dtl', 1)->nullable();
            $table->string('coa_ea', 1)->nullable();
            $table->string('coa_gli', 1)->nullable();
            $table->string('coa_manualtxn', 1)->nullable();
        });

        Schema::table('gl_account_description', function (Blueprint $table): void {
            $table->foreign('ad_account_type')
                ->references('at_account_type')
                ->on('gl_account_type_codes');
            $table->foreign('ad_usage')
                ->references('jtc_system_usage')
                ->on('gl_system_usage_codes');
        });
    }

    public function down(): void
    {
        Schema::table('gl_account_description', function (Blueprint $table): void {
            $table->dropForeign(['ad_usage']);
            $table->dropForeign(['ad_account_type']);
            $table->dropColumn([
                'ad_create_date',
                'ad_user_id',
                'coa_cct',
                'coa_dtl',
                'coa_ea',
                'coa_gli',
                'coa_manualtxn',
            ]);
            $table->string('ad_usage', 1)->nullable()->change();
        });
    }
};
