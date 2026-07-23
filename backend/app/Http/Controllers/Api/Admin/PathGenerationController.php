<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GeneratePlacePathsJob;
use App\Models\Place;
use App\Models\Work;

/**
 * Avvia la generazione automatica dei percorsi emotivi di un luogo.
 * Il lavoro vero (generazione narrazioni mancanti + costruzione percorsi) gira
 * in background: vedi GeneratePlacePathsJob.
 */
class PathGenerationController extends Controller
{
    public function generate(Place $place)
    {
        $hasWorks = Work::where('place_id', $place->id)->where('is_active', true)->exists();
        if (! $hasWorks) {
            return response()->json([
                'message' => 'Il luogo non ha opere attive.',
                'status'  => 'skipped',
            ], 422);
        }

        GeneratePlacePathsJob::dispatch($place->id);

        return response()->json([
            'message' => 'Generazione avviata: creo i percorsi «da emozione a emozione» su tutte le tappe e, dove manca, genero e approvo le narrazioni mancanti. Ci vuole qualche minuto.',
            'status'  => 'queued',
        ]);
    }
}
