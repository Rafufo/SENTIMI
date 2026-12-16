<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GeneratePlacePathsJob;
use App\Jobs\GenerateLanguageNarrationsJob;
use App\Models\Place;
use App\Models\Work;
use App\Models\WorkNarration;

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
            'message' => 'Generazione avviata: creo i percorsi «da emozione a emozione» su tutte le tappe e prepara come bozze le narrazioni mancanti.',
            'status'  => 'queued',
        ]);
    }

    public function generateLanguage(Place $place, string $lang)
    {
        $lang = strtolower($lang);
        if (! in_array($lang, ['en', 'fr', 'de', 'es'], true)) {
            return response()->json(['message' => "Lingua non gestita: {$lang}", 'status' => 'skipped'], 422);
        }
        $hasIt = WorkNarration::published()->where('language', 'it')
            ->whereHas('work', fn ($query) => $query->where('place_id', $place->id)->where('is_active', true))
            ->exists();
        if (! $hasIt) {
            return response()->json(['message' => 'Approva almeno una narrazione italiana prima di generare le traduzioni.', 'status' => 'skipped'], 422);
        }
        GenerateLanguageNarrationsJob::dispatch($place->id, $lang);

        return response()->json([
            'message' => "Generazione lingua «{$lang}» avviata in background dalle narrazioni italiane approvate. Ci vuole qualche minuto.",
            'status'  => 'queued',
        ]);
    }
}
