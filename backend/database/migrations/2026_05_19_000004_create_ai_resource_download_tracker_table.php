<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ai_resources', function (Blueprint $table): void {
            if (! Schema::hasColumn('ai_resources', 'is_active')) {
                $table->boolean('is_active')->default(true)->index()->after('post_date');
            }
        });

        if (! Schema::hasTable('ai_resources_download_tracker')) {
            Schema::create('ai_resources_download_tracker', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('ai_resource_id')->constrained('ai_resources')->cascadeOnDelete();
                $table->string('name')->nullable();
                $table->string('email')->nullable()->index();
                $table->string('phone')->nullable();
                $table->string('company')->nullable();
                $table->json('form_data')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->text('user_agent')->nullable();
                $table->timestamp('downloaded_at')->nullable()->index();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_resources_download_tracker');

        Schema::table('ai_resources', function (Blueprint $table): void {
            if (Schema::hasColumn('ai_resources', 'is_active')) {
                $table->dropColumn('is_active');
            }
        });
    }
};