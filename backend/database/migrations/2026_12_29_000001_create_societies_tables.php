<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('societies', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->json('aliases')->nullable();
            $table->string('sector_or_area')->nullable();
            $table->string('city', 40);
            $table->string('pincode', 12)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('source')->nullable();
            $table->boolean('verified')->default(false);
            $table->string('status', 20)->default('approved');
            $table->boolean('active')->default(true);
            $table->string('search_text', 500)->nullable();
            $table->timestamps();

            $table->index(['city', 'active', 'status']);
            $table->index('search_text');
        });

        Schema::create('society_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('society_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->constrained()->cascadeOnDelete();
            $table->boolean('is_served')->default(false);
            $table->timestamps();

            $table->unique(['society_id', 'service_id']);
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->foreignId('society_id')->nullable()->after('area')->constrained()->nullOnDelete();
            $table->string('address_kind', 30)->nullable()->after('society_id');
            $table->string('tower', 40)->nullable()->after('address_kind');
            $table->string('flat_number', 40)->nullable()->after('tower');
            $table->string('unlisted_society_name')->nullable()->after('flat_number');
            $table->string('unlisted_sector')->nullable()->after('unlisted_society_name');
            $table->foreignId('from_society_id')->nullable()->after('unlisted_sector')->constrained('societies')->nullOnDelete();
            $table->string('from_address_kind', 30)->nullable()->after('from_society_id');
            $table->string('from_tower', 40)->nullable()->after('from_address_kind');
            $table->string('from_flat_number', 40)->nullable()->after('from_tower');
            $table->string('from_unlisted_society_name')->nullable()->after('from_flat_number');
            $table->string('from_unlisted_sector')->nullable()->after('from_unlisted_society_name');
            $table->foreignId('to_society_id')->nullable()->after('from_unlisted_sector')->constrained('societies')->nullOnDelete();
            $table->string('to_address_kind', 30)->nullable()->after('to_society_id');
            $table->string('to_tower', 40)->nullable()->after('to_address_kind');
            $table->string('to_flat_number', 40)->nullable()->after('to_tower');
            $table->string('to_unlisted_society_name')->nullable()->after('to_flat_number');
            $table->string('to_unlisted_sector')->nullable()->after('to_unlisted_society_name');
        });

        $questions = DB::table('questions')->whereIn('key', ['area', 'from_city', 'to_city'])->get();
        foreach ($questions as $question) {
            $existing = DB::table('question_options')
                ->where('question_id', $question->id)
                ->pluck('value')
                ->all();
            $sort = (int) DB::table('question_options')->where('question_id', $question->id)->max('sort_order');

            foreach (['Kharar', 'Zirakpur'] as $city) {
                if (in_array($city, $existing, true)) {
                    continue;
                }
                $sort++;
                DB::table('question_options')->insert([
                    'question_id' => $question->id,
                    'label' => $city,
                    'value' => $city,
                    'sort_order' => $sort,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropConstrainedForeignId('society_id');
            $table->dropConstrainedForeignId('from_society_id');
            $table->dropConstrainedForeignId('to_society_id');
            $table->dropColumn([
                'address_kind',
                'tower',
                'flat_number',
                'unlisted_society_name',
                'unlisted_sector',
                'from_address_kind',
                'from_tower',
                'from_flat_number',
                'from_unlisted_society_name',
                'from_unlisted_sector',
                'to_address_kind',
                'to_tower',
                'to_flat_number',
                'to_unlisted_society_name',
                'to_unlisted_sector',
            ]);
        });

        Schema::dropIfExists('society_services');
        Schema::dropIfExists('societies');
    }
};
