<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('gm_ar_payment', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('filter_id', 20)->unique('uq_gm_ar_payment_filter_id');
            $this->filterColumns($table);
            $this->auditColumns($table);
        });

        Schema::create('gm_ar_payment_h', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('ar_type', 10);
            $table->string('pay_id', 10)->unique('uq_gm_ar_payment_h_pay_id');
            $table->string('description', 100)->nullable();
            $table->string('pay_default', 1)->nullable();
            $table->string('pref_hc', 5)->nullable();
            $table->string('from_collection', 1)->nullable();
            $this->auditColumns($table);

            $table->unique(['ar_type', 'pay_id'], 'uq_gm_ar_payment_h_ar_type_pay_id');
        });

        Schema::create('gm_ar_payment_d', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('pay_id', 10);
            $table->string('filter_id', 20);
            $this->filterColumns($table);
            $table->string('parameter_3', 255)->nullable();
            $this->auditColumns($table);

            $table->unique(['pay_id', 'filter_id'], 'uq_gm_ar_payment_d_pay_id_filter_id');
            $table->foreign('pay_id', 'fk_gm_ar_payment_d_pay_id')->references('pay_id')->on('gm_ar_payment_h');
            $table->foreign('filter_id', 'fk_gm_ar_payment_d_filter_id')->references('filter_id')->on('gm_ar_payment');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('gm_ar_payment_d');
        Schema::dropIfExists('gm_ar_payment_h');
        Schema::dropIfExists('gm_ar_payment');
    }

    private function filterColumns(Blueprint $table): void
    {
        $table->string('type', 10)->nullable();
        $table->string('title', 100)->nullable();
        $table->string('input_id', 100)->nullable();
        $table->integer('seq')->nullable();
        $table->string('required', 1)->nullable();
        $table->string('show', 1)->nullable();
        $table->string('readonly', 1)->nullable();
        $table->string('search', 1)->nullable();
        $table->string('parameter_1', 255)->nullable();
        $table->string('parameter_2', 255)->nullable();
    }

    private function auditColumns(Blueprint $table): void
    {
        $table->foreignId('created_by')->constrained('users');
        $table->foreignId('updated_by')->nullable()->constrained('users');
        $table->timestampsTz();
    }
};
