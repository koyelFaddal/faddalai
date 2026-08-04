<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cta_leads', function (Blueprint $table): void {
            $table->unique(['email', 'source_type']);
        });
    }

    public function down(): void
    {
        Schema::table('cta_leads', function (Blueprint $table): void {
            $table->dropUnique(['email', 'source_type']);
        });
    }
};
