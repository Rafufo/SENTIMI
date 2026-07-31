<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * L'unicita' della narrazione ora include la lingua: (work, emozione, lingua).
 * Prima era (work, emozione) e impediva di avere la stessa opera+emozione in
 * lingue diverse.
 */
return new class extends Migration {
    public function up(): void
    {
        // Prima il nuovo indice (work_id resta la colonna piu' a sinistra, quindi
        // copre la foreign key), poi si puo' togliere il vecchio.
        Schema::table('work_narrations', function (Blueprint $table) {
            $table->unique(['work_id', 'emotion_name', 'language'], 'wn_work_emotion_lang_unique');
        });
        Schema::table('work_narrations', function (Blueprint $table) {
            $table->dropUnique('work_narrations_work_id_emotion_name_unique');
        });
    }

    public function down(): void
    {
        Schema::table('work_narrations', function (Blueprint $table) {
            $table->dropUnique('wn_work_emotion_lang_unique');
            $table->unique(['work_id', 'emotion_name'], 'work_narrations_work_id_emotion_name_unique');
        });
    }
};
