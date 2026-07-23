<?php

namespace App\Jobs;

use App\Models\Emotion;
use App\Models\Path;
use App\Models\PathStep;
use App\Models\Place;
use App\Models\Work;
use App\Models\WorkNarration;
use App\Services\OllamaProvider;
use App\Services\PiperTTSService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

/**
 * Genera i percorsi emotivi di un luogo "da emozione a emozione, verso il
 * benessere", coprendo tutte le tappe.
 *
 * Per ogni coppia partenza->arrivo (PAIRS) crea un percorso con TUTTE le opere
 * attive del luogo: la prima meta' delle tappe usa la narrazione dell'emozione
 * di partenza, la seconda meta' quella di arrivo. Le narrazioni mancanti per la
 * coppia (opera, emozione) vengono generate dall'IA e auto-approvate.
 *
 * Gira in background: la generazione Ollama e' lenta (decine di secondi per
 * narrazione) e questo job puo' produrne parecchie la prima volta.
 */
class GeneratePlacePathsJob implements ShouldQueue
{
    use Queueable;

    public int $timeout = 3600; // fino a 1h: molte narrazioni la prima volta
    public int $tries   = 1;

    /** Traiettorie "verso il benessere": ogni emozione dominante -> uno stato piu' sereno/aperto. */
    public const PAIRS = [
        'tensione'   => 'quiete',
        'malinconia' => 'apertura',
        'curiosità'  => 'meraviglia',
        'meraviglia' => 'apertura',
        'apertura'   => 'quiete',
        'quiete'     => 'meraviglia',
    ];

    public function __construct(public readonly int $placeId) {}

    public function handle(OllamaProvider $ai, PiperTTSService $tts): void
    {
        $place = Place::find($this->placeId);
        if (! $place) {
            return;
        }

        $works = Work::where('place_id', $place->id)
            ->where('is_active', true)
            ->with('room')
            ->orderByRaw('room_id is null, room_id')
            ->orderBy('id')
            ->get()
            ->values();

        if ($works->isEmpty()) {
            Log::warning("GeneratePlacePathsJob: luogo {$place->id} senza opere attive.");
            return;
        }

        $n    = $works->count();
        $half = (int) ceil($n / 2);
        $emotionIds = Emotion::pluck('id', 'name');

        // Emozione di fase per posizione: prima meta' = partenza, seconda = arrivo.
        $phaseEmotion = function (int $i, string $start, string $target) use ($half): string {
            return $i < $half ? $start : $target;
        };

        // 1) Assicura una narrazione APPROVATA per ogni (opera, emozione) che servira'.
        $needed = []; // work_id => [emotion => true]
        foreach (self::PAIRS as $start => $target) {
            foreach ($works as $i => $work) {
                $needed[$work->id][$phaseEmotion($i, $start, $target)] = true;
            }
        }

        foreach ($works as $work) {
            $visual = null; // analisi immagine una sola volta per opera
            foreach (array_keys($needed[$work->id] ?? []) as $emotion) {
                $narr = WorkNarration::where('work_id', $work->id)
                    ->where('emotion_name', $emotion)->first();

                if ($narr && $narr->is_approved) {
                    continue;
                }
                if ($narr && ! $narr->is_approved) {
                    $narr->update(['is_approved' => true]);
                    continue;
                }

                // Manca del tutto: genero con l'IA e auto-approvo.
                if ($visual === null) {
                    $visual = $this->analyze($ai, $work);
                }
                $result = $ai->generateNarration([
                    'work' => $work->toArray(),
                    'language' => 'it',
                    'visual_description' => $visual,
                    'emotion' => $emotion,
                ]);
                $parsed = $result['parsed'] ?? null;
                if (! $parsed) {
                    Log::warning("GeneratePlacePathsJob: niente narrazione per {$work->title}/{$emotion}");
                    continue;
                }
                $audioText = $parsed['audio_text'] ?? null;
                $audioPath = $audioText ? $tts->synthesize($audioText) : null;

                WorkNarration::updateOrCreate(
                    ['work_id' => $work->id, 'emotion_name' => $emotion],
                    [
                        'title'              => $parsed['title']              ?? null,
                        'intro'              => $parsed['intro']              ?? null,
                        'observation_detail' => $parsed['observation_detail'] ?? null,
                        'guide_question'     => $parsed['guide_question']     ?? null,
                        'gesture'            => $parsed['gesture']            ?? null,
                        'audio_text'         => $audioText,
                        'safety_note'        => $parsed['safety_note']        ?? null,
                        'audio_path'         => $audioPath,
                        'is_approved'        => true, // auto-approvazione richiesta
                        'model_used'         => $result['model'] ?? config('services.ollama.model'),
                        'generated_at'       => now(),
                    ]
                );
            }
        }

        // 2) Rimuovo i vecchi percorsi auto (nomenclatura precedente sbagliata).
        Path::where('place_id', $place->id)
            ->where('title', 'like', 'Percorso emozionale%')
            ->get()->each(function (Path $p) {
                $p->steps()->delete();
                $p->delete();
            });

        // 3) Costruisco un percorso per ogni coppia, con tutte le tappe.
        foreach (self::PAIRS as $start => $target) {
            if (! $emotionIds->has($start)) {
                continue;
            }
            $title = 'Da ' . $start . ' a ' . $target;

            $path = Path::updateOrCreate(
                ['place_id' => $place->id, 'title' => $title],
                [
                    'start_emotion_id' => $emotionIds[$start] ?? null,
                    'target_direction' => $start . '→' . $target,
                    'duration_minutes' => max(10, $n * 5),
                    'audience_type'    => 'general',
                    'is_template'      => false,
                    'is_validated'     => true,
                    'is_active'        => true,
                ]
            );

            $path->steps()->delete();

            foreach ($works as $i => $work) {
                $emotion = $phaseEmotion($i, $start, $target);
                $narr = WorkNarration::where('work_id', $work->id)
                    ->where('emotion_name', $emotion)
                    ->where('is_approved', true)
                    ->first();

                $room = $work->room?->name;
                $instruction = $room
                    ? "Nella {$room}, fermati davanti a «{$work->title}»."
                    : "Fermati davanti a «{$work->title}».";

                PathStep::create([
                    'path_id'     => $path->id,
                    'work_id'     => $work->id,
                    'order_index' => $i,
                    'emotion_name' => $emotion,
                    'instruction' => $instruction,
                    'question'    => $narr?->guide_question,
                    'gesture'     => $narr?->gesture,
                ]);
            }
        }

        Log::info("GeneratePlacePathsJob: luogo {$place->id} -> " . count(self::PAIRS) . " percorsi, {$n} tappe ciascuno.");
    }

    private function analyze(OllamaProvider $ai, Work $work): string
    {
        if (empty($work->image_path)) {
            return '';
        }
        $rel = ltrim(preg_replace('#^/storage/#', '', $work->image_path), '/');
        $abs = storage_path('app/public/' . $rel);
        try {
            return (string) $ai->analyzeImage($abs);
        } catch (\Throwable $e) {
            Log::warning("GeneratePlacePathsJob analyze: {$e->getMessage()}");
            return '';
        }
    }
}
