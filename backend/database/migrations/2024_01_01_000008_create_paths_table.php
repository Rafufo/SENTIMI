<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('paths', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->foreignId('start_emotion_id')->nullable()->constrained('emotions')->nullOnDelete();
            $table->string('target_direction')->nullable(); // quiete→meraviglia, tensione→apertura…
            $table->integer('duration_minutes')->default(30);
            $table->string('audience_type')->default('general'); // general|school|family|corporate
            $table->boolean('is_template')->default(false);
            $table->boolean('is_validated')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paths');
    }
};
