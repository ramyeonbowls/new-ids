<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('web_menu', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->integer('menuid')->generatedAs();
            $table->integer('previd')->nullable();
            $table->integer('level')->nullable();
            $table->string('menu', 100)->nullable();
            $table->string('mlink', 255)->nullable();
            $table->string('menufn', 50)->nullable();
            $table->smallInteger('menuseq')->nullable();
            $table->string('menupd', 200)->nullable();
            $table->string('sts', 255)->nullable();
            $table->string('tcode', 20)->default('');
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique('menuid');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('web_menu');
    }
};
