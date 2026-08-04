<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('leads')) {
            Schema::table('leads', function (Blueprint $table) {
                $columns = [
                    'device_id',
                    'browser_info',
                    'browser_version',
                    'device_info',
                    'device_type',
                    'platform',
                    'user_agent',
                    'ip_address',
                    'physical_device_type',
                ];

                foreach ($columns as $column) {
                    if (Schema::hasColumn('leads', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }

        if (! Schema::hasTable('user_device_details')) {
            Schema::create('user_device_details', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('leads')->cascadeOnDelete();
                $table->string('browser_name');
                $table->string('device_info')->nullable();
                $table->string('physical_device_type');
                $table->text('user_agent')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->timestamps();

                $table->unique(['user_id', 'physical_device_type', 'browser_name']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('user_device_details');
    }
};