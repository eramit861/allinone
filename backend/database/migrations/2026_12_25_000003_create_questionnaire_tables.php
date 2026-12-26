<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('questionnaires', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('questionnaire_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('step')->default(1);
            $table->string('step_title');
            $table->string('key', 60);
            $table->string('label');
            $table->string('type', 30);
            $table->boolean('is_required')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->json('show_if')->nullable();
            $table->string('help_text')->nullable();
            $table->timestamps();

            $table->unique(['questionnaire_id', 'key']);
        });

        Schema::create('question_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')->constrained()->cascadeOnDelete();
            $table->string('label');
            $table->string('value');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->foreignId('questionnaire_id')->constrained()->cascadeOnDelete();
            $table->string('status', 30)->default('new');
            $table->string('name');
            $table->string('email');
            $table->string('mobile', 15);
            $table->string('area', 40);
            $table->boolean('consent')->default(false);
            $table->json('answers');
            $table->timestamps();
        });

        Schema::create('estimates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->boolean('prices_visible')->default(false);
            $table->decimal('minutes_min', 10, 2);
            $table->decimal('minutes_typical', 10, 2);
            $table->decimal('minutes_max', 10, 2);
            $table->unsignedInteger('one_time_min_paise')->nullable();
            $table->unsignedInteger('one_time_max_paise')->nullable();
            $table->unsignedInteger('monthly_min_paise')->nullable();
            $table->unsignedInteger('monthly_max_paise')->nullable();
            $table->json('assumptions');
            $table->json('lines');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('estimates');
        Schema::dropIfExists('leads');
        Schema::dropIfExists('question_options');
        Schema::dropIfExists('questions');
        Schema::dropIfExists('questionnaires');
    }
};
