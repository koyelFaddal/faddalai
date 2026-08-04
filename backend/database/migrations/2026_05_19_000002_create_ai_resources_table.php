<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_resources', function (Blueprint $table): void {
            $table->id();
            $table->string('title')->index();
            $table->longText('description');
            $table->string('file');
            $table->string('file_original_name')->nullable();
            $table->unsignedBigInteger('file_size')->nullable();
            $table->string('file_mime_type')->nullable();
            $table->string('file_extension', 20)->nullable();
            $table->string('preview_image')->nullable();
            $table->bigInteger('post_date')->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_resources');
    }
};