<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('hourly_rate_key', 40);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug');
            $table->string('unit', 30);
            $table->decimal('min_minutes', 8, 2);
            $table->decimal('max_minutes', 8, 2);
            $table->decimal('typical_minutes', 8, 2);
            $table->unsignedTinyInteger('staff_required')->default(1);
            $table->string('skill', 40);
            $table->string('frequency', 30)->default('as_needed');
            $table->boolean('is_addon')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('material_cost_paise')->default(0);
            $table->boolean('materials_optional')->default(true);
            $table->string('approval_status', 20)->default('draft');
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['service_id', 'slug']);
        });

        Schema::create('hourly_rates', function (Blueprint $table) {
            $table->id();
            $table->string('key', 40)->unique();
            $table->string('label');
            $table->unsignedInteger('rate_paise');
            $table->string('approval_status', 20)->default('draft');
            $table->timestamps();
        });

        Schema::create('pricing_settings', function (Blueprint $table) {
            $table->id();
            $table->decimal('margin_percent', 5, 2)->default(25);
            $table->decimal('gst_percent', 5, 2)->default(18);
            $table->decimal('cgst_percent', 5, 2)->default(9);
            $table->decimal('utgst_percent', 5, 2)->default(9);
            $table->decimal('sgst_percent', 5, 2)->default(9);
            $table->unsignedInteger('default_travel_paise')->default(0);
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action');
            $table->string('auditable_type')->nullable();
            $table->unsignedBigInteger('auditable_id')->nullable();
            $table->json('before')->nullable();
            $table->json('after')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('pricing_settings');
        Schema::dropIfExists('hourly_rates');
        Schema::dropIfExists('tasks');
        Schema::dropIfExists('services');
        Schema::dropIfExists('categories');
    }
};
