<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('emotions', function (Blueprint $table) {
            $table->id();
            $table->string('name');                         // quiete, tensione, meraviglia, apertura…
            $table->string('axis')->nullable();             // valence | arousal | dominance
            $table->string('color', 7)->nullable();         // hex color
            $table->text('description')->nullable();
            $table->text('safe_copy')->nullable();          // formula poetica non-clinica
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('emotions');
    }
};
