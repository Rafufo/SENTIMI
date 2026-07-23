<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Emozione di fase per ogni tappa del percorso: un percorso va "da emozione a
 * emozione" e ogni opera viene mostrata con la narrazione dell'emozione del suo
 * punto nel viaggio (prima parte = partenza, seconda = arrivo).
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::table('path_steps', function (Blueprint $table) {
            $table->string('emotion_name', 100)->nullable()->after('order_index');
        });
    }

    public function down(): void
    {
        Schema::table('path_steps', function (Blueprint $table) {
            $table->dropColumn('emotion_name');
        });
    }
};
