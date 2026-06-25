<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('work_narrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('work_id')->constrained()->cascadeOnDelete();
            $table->string('emotion_name', 100);
            $table->string('title')->nullable();
            $table->text('intro')->nullable();
            $table->text('observation_detail')->nullable();
            $table->text('guide_question')->nullable();
            $table->text('gesture')->nullable();
            $table->text('audio_text')->nullable();
            $table->text('safety_note')->nullable();
            $table->boolean('is_approved')->default(false);
            $table->string('model_used', 100)->nullable();
            $table->timestamp('generated_at')->nullable();
            $table->timestamps();

            $table->unique(['work_id', 'emotion_name']);
            $table->index('is_approved');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('work_narrations');
    }
};
