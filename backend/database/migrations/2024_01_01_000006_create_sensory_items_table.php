<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sensory_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('place_id')->constrained()->cascadeOnDelete();
            $table->string('type'); // tea|scent|audio|visual|participatory|device
            $table->string('name');
            $table->text('description')->nullable();
            $table->json('emotion_tags')->nullable();
            $table->tinyInteger('intensity')->default(1); // 1-5
            $table->text('safety_notes')->nullable();
            $table->string('file_path')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sensory_items');
    }
};
