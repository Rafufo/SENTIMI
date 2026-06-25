<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ai_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('session_id')->nullable();
            $table->string('session_type')->nullable(); // solo|live
            $table->string('prompt_hash', 64);
            $table->json('retrieved_sources_json')->nullable();
            $table->longText('output');
            $table->boolean('approved')->default(false);
            $table->boolean('has_clinical_content')->default(false); // flag sicurezza
            $table->timestamps();

            $table->index(['session_id', 'session_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_logs');
    }
};
