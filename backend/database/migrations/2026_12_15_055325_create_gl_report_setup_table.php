<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('gl_report_setup', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->decimal('bs_seq', 10, 0);
            $table->string('bs_prog_id', 3);
            $table->string('bs_entity', 2)->nullable();
            $table->string('bs_group', 500)->nullable();
            $table->string('bs_category', 500)->nullable();
            $table->string('bs_alias', 10)->nullable();
            $table->string('bs_description', 500)->nullable();
            for ($index = 1; $index <= 10; $index++) {
                $table->string("bs_whereMajMinLike{$index}", 10)->nullable();
            }
            $table->string('bs_edition', 1)->nullable();
            $table->string('bs_remark', 500)->nullable();
            $table->string('bs_plus_min', 2)->nullable();
            $table->string('bs_prev_month', 1)->nullable();
            $table->string('bs_base_on_budget', 1)->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();

            $table->unique(['bs_prog_id', 'bs_seq'], 'uq_gl_report_setup_prog_seq');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gl_report_setup');
    }
};
