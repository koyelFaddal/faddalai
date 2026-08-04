<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ai_resources', function (Blueprint $table): void {
            if (! Schema::hasColumn('ai_resources', 'file_original_name')) {
                $table->string('file_original_name')->nullable()->after('file');
            }

            if (! Schema::hasColumn('ai_resources', 'file_size')) {
                $table->unsignedBigInteger('file_size')->nullable()->after('file_original_name');
            }

            if (! Schema::hasColumn('ai_resources', 'file_mime_type')) {
                $table->string('file_mime_type')->nullable()->after('file_size');
            }

            if (! Schema::hasColumn('ai_resources', 'file_extension')) {
                $table->string('file_extension', 20)->nullable()->after('file_mime_type');
            }

            if (! Schema::hasColumn('ai_resources', 'preview_image')) {
                $table->string('preview_image')->nullable()->after('file_extension');
            }
        });
    }

    public function down(): void
    {
        Schema::table('ai_resources', function (Blueprint $table): void {
            if (Schema::hasColumn('ai_resources', 'preview_image')) {
                $table->dropColumn('preview_image');
            }

            if (Schema::hasColumn('ai_resources', 'file_extension')) {
                $table->dropColumn('file_extension');
            }

            if (Schema::hasColumn('ai_resources', 'file_mime_type')) {
                $table->dropColumn('file_mime_type');
            }

            if (Schema::hasColumn('ai_resources', 'file_size')) {
                $table->dropColumn('file_size');
            }

            if (Schema::hasColumn('ai_resources', 'file_original_name')) {
                $table->dropColumn('file_original_name');
            }
        });
    }
};