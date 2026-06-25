<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('live_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')->constrained()->cascadeOnDelete();
            $table->foreignId('leader_id')->constrained('users')->cascadeOnDelete();
            $table->string('leader_type'); // group_leader | internal_guide
            $table->string('title');
            $table->string('status')->default('draft'); // draft|active|closed
            $table->string('access_code', 8)->unique();
            $table->integer('duration_minutes')->default(60);
            $table->foreignId('dominant_emotion_id')->nullable()->constrained('emotions')->nullOnDelete();
            $table->string('target_direction')->nullable();
            $table->foreignId('path_id')->nullable()->constrained()->nullOnDelete();
            $table->integer('current_step_index')->default(0);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('live_sessions');
    }
};
