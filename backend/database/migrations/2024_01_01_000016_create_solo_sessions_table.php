<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('solo_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')->constrained()->cascadeOnDelete();
            $table->string('anonymous_token', 64)->unique();
            $table->string('language', 5)->default('it');
            $table->integer('duration_minutes')->default(30);
            $table->foreignId('dominant_emotion_id')->nullable()->constrained('emotions')->nullOnDelete();
            $table->foreignId('path_id')->nullable()->constrained()->nullOnDelete();
            $table->integer('current_step_index')->default(0);
            $table->string('status')->default('active'); // active|completed
            $table->json('answers')->nullable();
            $table->string('final_word')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('solo_sessions');
    }
};
