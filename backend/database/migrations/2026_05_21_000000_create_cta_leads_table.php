<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cta_leads', function (Blueprint $table): void {
            $table->id();
            $table->string('name')->index();
            $table->string('email')->index();
            $table->string('phone', 40)->nullable()->index();
            $table->string('city')->nullable()->index();
            $table->tinyInteger('source_type')
                ->comment('1=AI Research, 2=AI Resources, 3=AI News, 4=AI Community, 5=Industries, 6=Case Studies, 7=Blog/Insights')
                ->index();
            $table->string('cta_button');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cta_leads');
    }
};
