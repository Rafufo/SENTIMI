<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('work_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('work_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description');
            $table->json('emotion_tags')->nullable();        // array di emotion id
            $table->text('observation_prompt')->nullable();  // domanda guida all'osservazione
            $table->string('audio_path')->nullable();
            $table->text('audio_transcription')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_validated')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_details');
    }
};
