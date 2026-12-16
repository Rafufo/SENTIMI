<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('paths', function (Blueprint $table) {
            $table->string('visit_mode', 10)->nullable();
        });
        Schema::table('live_sessions', function (Blueprint $table) {
            $table->json('itinerary')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('live_sessions', fn (Blueprint $table) => $table->dropColumn('itinerary'));
        Schema::table('paths', fn (Blueprint $table) => $table->dropColumn('visit_mode'));
    }
};
