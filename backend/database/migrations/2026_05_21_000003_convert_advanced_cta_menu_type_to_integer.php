<?php

use App\Models\AdvancedCtaLead;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('advanced_cta_leads')) {
            return;
        }

        $column = DB::selectOne("
            SELECT DATA_TYPE
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = 'advanced_cta_leads'
                AND COLUMN_NAME = 'menu_type'
        ");

        if (in_array($column?->DATA_TYPE, ['tinyint', 'smallint', 'mediumint', 'int', 'integer', 'bigint'], true)) {
            return;
        }

        Schema::table('advanced_cta_leads', function (Blueprint $table): void {
            if (! Schema::hasColumn('advanced_cta_leads', 'menu_type_code')) {
                $table->tinyInteger('menu_type_code')->nullable()->after('menu_type');
            }
        });

        foreach (AdvancedCtaLead::MENU_TYPES as $code => $label) {
            DB::table('advanced_cta_leads')
                ->where('menu_type', $label)
                ->orWhere('menu_type', (string) $code)
                ->update(['menu_type_code' => $code]);
        }

        foreach ($this->menuTypeAliases() as $label => $code) {
            DB::table('advanced_cta_leads')
                ->where('menu_type', $label)
                ->update(['menu_type_code' => $code]);
        }

        DB::table('advanced_cta_leads')
            ->whereNull('menu_type_code')
            ->update(['menu_type_code' => 1]);

        Schema::table('advanced_cta_leads', function (Blueprint $table): void {
            $table->dropUnique('advanced_cta_leads_email_menu_type_unique');
        });

        DB::statement('ALTER TABLE advanced_cta_leads DROP COLUMN menu_type');
        DB::statement("ALTER TABLE advanced_cta_leads CHANGE menu_type_code menu_type TINYINT NOT NULL COMMENT '1=Prompt Engineering, 2=AI Automation & Workflows, 3=Generative AI, 4=AI for Professionals, 5=AI for Business Growth, 6=AI Careers & Freelancing, 7=Enterprise AI Training, 8=AI for Government Institutions, 9=AI Strategy & Consulting, 10=Custom AI Development, 11=Generative AI Solutions, 12=AI Automation Solutions, 13=AI Chatbots & Assistants, 14=AI Analytics & Intelligence, 15=AI Integration Services, 16=Solutions by Industry'");

        Schema::table('advanced_cta_leads', function (Blueprint $table): void {
            $table->unique(['email', 'menu_type']);
            $table->index('menu_type');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('advanced_cta_leads')) {
            return;
        }

        Schema::table('advanced_cta_leads', function (Blueprint $table): void {
            $table->dropUnique('advanced_cta_leads_email_menu_type_unique');
            $table->dropIndex(['menu_type']);
            $table->dropIndex(['created_at']);
            $table->string('menu_type_label')->nullable()->after('menu_type');
        });

        foreach (AdvancedCtaLead::MENU_TYPES as $code => $label) {
            DB::table('advanced_cta_leads')
                ->where('menu_type', $code)
                ->update(['menu_type_label' => $label]);
        }

        DB::statement('ALTER TABLE advanced_cta_leads DROP COLUMN menu_type');
        DB::statement('ALTER TABLE advanced_cta_leads CHANGE menu_type_label menu_type VARCHAR(255) NOT NULL');

        Schema::table('advanced_cta_leads', function (Blueprint $table): void {
            $table->unique(['email', 'menu_type']);
            $table->index('menu_type');
        });
    }

    private function menuTypeAliases(): array
    {
        return [
            'AI Automation Marketing' => 2,
            'AI Professional' => 4,
            'AI Government Institution' => 8,
            'AI Strategy' => 9,
            'Solutions By Industry' => 16,
        ];
    }
};
