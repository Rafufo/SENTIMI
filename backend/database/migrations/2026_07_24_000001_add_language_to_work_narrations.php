<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lingua della narrazione: le narrazioni esistono per opera+emozione+lingua.
 * Le righe attuali diventano italiane ('it').
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::table('work_narrations', function (Blueprint $table) {
            $table->string('language', 5)->default('it')->after('emotion_name');
        });
    }

    public function down(): void
    {
        Schema::table('work_narrations', function (Blueprint $table) {
            $table->dropColumn('language');
        });
    }
};
