<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sensory_triggers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('path_step_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('sensory_item_id')->constrained()->cascadeOnDelete();
            $table->string('trigger_mode')->default('manual'); // manual|assisted|automatic_future
            $table->text('instruction_for_guide')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sensory_triggers');
    }
};
