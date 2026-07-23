<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Il form "Sale" presenta il piano come testo libero ("Piano terra",
 * "Piano nobile", "Ammezzato") e ha un campo "Ordine di visita" che pero'
 * non aveva colonna dove atterrare. Allineo lo schema a cio' che l'interfaccia
 * gia' chiede: floor diventa stringa, e aggiungo sort_order.
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::table('rooms', function (Blueprint $table) {
            $table->string('floor', 50)->nullable()->default(null)->change();
            $table->integer('sort_order')->default(0)->after('floor');
        });
    }

    public function down(): void
    {
        Schema::table('rooms', function (Blueprint $table) {
            $table->dropColumn('sort_order');
            $table->integer('floor')->default(0)->change();
        });
    }
};
