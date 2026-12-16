<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Aggiorna le frasi mostrate dopo il questionario: descrivono il modo della
 * visita proposta, non lo stato della persona.
 */
return new class extends Migration
{
    private const COPY = [
        'quiete'     => ["Emerge un bisogno di quiete e ricomposizione.", "Ti proponiamo una visita lenta, con soste lunghe e poche parole."],
        'meraviglia' => ["Si percepisce un'apertura verso la meraviglia.", "Ti proponiamo una visita che si lascia sorprendere: sguardi larghi, poi i dettagli."],
        'tensione'   => ["C'è un'energia in cerca di direzione.", "Ti proponiamo una visita con un ritmo chiaro: tappe brevi, una cosa alla volta."],
        'apertura'   => ["Si avverte una disponibilità all'incontro.", "Ti proponiamo una visita aperta, con domande da portare con te."],
        'malinconia' => ["Affiora una disposizione riflessiva e raccolta.", "Ti proponiamo una visita raccolta, con il tempo di restare davanti alle opere."],
        'curiosità'  => ["C'è un bisogno narrativo di esplorare e scoprire.", "Ti proponiamo una visita da esplorare, ricca di dettagli da scoprire."],
    ];

    public function up(): void
    {
        // Aggiorna solo le frasi rimaste quelle originali: non tocca testi già personalizzati dal curatore.
        foreach (self::COPY as $name => [$old, $new]) {
            DB::table('emotions')->where('name', $name)->where('safe_copy', $old)->update(['safe_copy' => $new]);
        }
    }

    public function down(): void
    {
        foreach (self::COPY as $name => [$old, $new]) {
            DB::table('emotions')->where('name', $name)->where('safe_copy', $new)->update(['safe_copy' => $old]);
        }
    }
};
