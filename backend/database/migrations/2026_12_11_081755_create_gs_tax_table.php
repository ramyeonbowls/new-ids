<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('gs_tax', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('gt_region', 20)->nullable();
            $table->string('gt_entity', 20)->nullable();
            $table->string('gt_branch', 20)->nullable();
            $table->string('gt_tax_id', 5)->unique();
            $table->string('gt_tax_desc', 30)->nullable();
            $table->float('gt_ppn_pct')->nullable();
            $table->string('gt_gl_accoungt_ppn', 5)->nullable();
            $table->string('gt_gl_branch', 5)->nullable();
            $table->string('gt_gl_div', 5)->nullable();
            $table->string('gt_gl_dept', 5)->nullable();
            $table->string('gt_gl_mjr1', 5)->nullable();
            $table->string('gt_gl_mjr2', 5)->nullable();
            $table->string('gt_gl_mnr', 5)->nullable();
            $table->string('gt_gl_analisys', 5)->nullable();
            $table->string('gt_gl_filler', 5)->nullable();
            $table->string('gt_goverment_tax', 1)->nullable();
            $table->string('gt_oth_dpp', 5)->nullable();
            $table->integer('gt_ppn_hit')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement("
                ALTER TABLE gs_tax
                ADD CONSTRAINT ck_gs_tax_gt_oth_dpp
                CHECK (
                    gt_oth_dpp IS NULL
                    OR (
                        gt_oth_dpp <> ''
                        AND gt_oth_dpp ~ '^[0-9]+/[0-9]+$'
                    )
                )
            ");
        } elseif (DB::getDriverName() === 'sqlsrv') {
            DB::statement("
                ALTER TABLE gs_tax
                ADD CONSTRAINT ck_gs_tax_gt_oth_dpp
                CHECK (
                    gt_oth_dpp IS NULL
                    OR (
                        gt_oth_dpp LIKE '[0-9]%/[0-9]%'
                        AND gt_oth_dpp NOT LIKE '%[^0-9/]%'
                    )
                )
            ");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gs_tax');
    }
};
