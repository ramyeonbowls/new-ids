<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('web_usr_group_acl', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->integer('menuid');
            $table->string('groupid', 16)->default('');
            $table->foreignId('created_by')->constrained('users');
            $table->foreignId('updated_by')->nullable()->constrained('users');
            $table->timestampsTz();
            $table->unique(['menuid', 'groupid']);
            $table->foreign('menuid')->references('menuid')->on('web_menu');
            $table->foreign('groupid')->references('groupid')->on('web_usr_group');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('web_usr_group_acl');
    }
};
