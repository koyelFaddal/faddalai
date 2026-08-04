<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('advanced_cta_leads', function (Blueprint $table): void {
            $table->id();
            $table->string('name')->index();
            $table->string('email')->index();
            $table->string('phone', 40)->nullable()->index();
            $table->string('city')->nullable()->index();
            $table->string('company_name')->nullable()->index();
            $table->text('message')->nullable();
            $table->string('uploaded_document', 500)->nullable();
            $table->tinyInteger('menu_type')
                ->comment('1=Prompt Engineering, 2=AI Automation & Workflows, 3=Generative AI, 4=AI for Professionals, 5=AI for Business Growth, 6=AI Careers & Freelancing, 7=Enterprise AI Training, 8=AI for Government Institutions, 9=AI Strategy & Consulting, 10=Custom AI Development, 11=Generative AI Solutions, 12=AI Automation Solutions, 13=AI Chatbots & Assistants, 14=AI Analytics & Intelligence, 15=AI Integration Services, 16=Solutions by Industry')
                ->index();
            $table->timestamps();

            $table->unique(['email', 'menu_type']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('advanced_cta_leads');
    }
};
