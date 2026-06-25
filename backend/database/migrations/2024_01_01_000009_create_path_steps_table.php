<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('path_steps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('path_id')->constrained()->cascadeOnDelete();
            $table->foreignId('work_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('detail_id')->nullable()->constrained('work_details')->nullOnDelete();
            $table->integer('order_index')->default(0);
            $table->text('instruction')->nullable();
            $table->text('question')->nullable();
            $table->string('gesture')->nullable();
            $table->foreignId('sensory_trigger_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('path_steps');
    }
};
