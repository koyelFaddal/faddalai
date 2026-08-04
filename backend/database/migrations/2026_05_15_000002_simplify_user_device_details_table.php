<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('user_device_details')) {
            return;
        }

        try {
            Schema::table('user_device_details', function (Blueprint $table) {
                $table->dropUnique('user_device_details_device_id_browser_name_unique');
            });
        } catch (Throwable) {
            //
        }

        Schema::table('user_device_details', function (Blueprint $table) {
            if (! Schema::hasColumn('user_device_details', 'device_info')) {
                $table->string('device_info')->nullable()->after('browser_name');
            }

            if (! Schema::hasColumn('user_device_details', 'physical_device_type')) {
                $table->string('physical_device_type')->default('desktop')->after('device_info');
            }
        });

        Schema::table('user_device_details', function (Blueprint $table) {
            $columns = [
                'device_id',
                'browser_version',
                'device_type',
                'platform',
            ];

            foreach ($columns as $column) {
                if (Schema::hasColumn('user_device_details', $column)) {
                    $table->dropColumn($column);
                }
            }
        });

        try {
            Schema::table('user_device_details', function (Blueprint $table) {
                $table->unique(['user_id', 'physical_device_type', 'browser_name'], 'user_device_details_user_device_browser_unique');
            });
        } catch (Throwable) {
            //
        }
    }

    public function down(): void
    {
        //
    }
};