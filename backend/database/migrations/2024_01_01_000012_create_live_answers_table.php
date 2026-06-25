<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('live_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('live_sessions')->cascadeOnDelete();
            $table->foreignId('participant_id')->constrained('live_participants')->cascadeOnDelete();
            $table->unsignedBigInteger('question_id');
            $table->string('answer_value');
            $table->string('emotion_tag')->nullable();
            $table->tinyInteger('intensity')->default(3); // 1-5
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('live_answers');
    }
};
