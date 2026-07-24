<?php

namespace App\Jobs;

use App\Models\Work;
use App\Models\WorkNarration;
use App\Services\OllamaProvider;
use App\Services\PiperTTSService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

/**
 * Genera le narrazioni di un luogo in una lingua diversa dall'italiano,
 * rispecchiando l'insieme italiano gia' approvato: per ogni (opera, emozione)
 * con narrazione IT approvata produce la versione nella lingua richiesta
 * (testo dall'IA nella lingua + audio con la voce madrelingua) e la auto-approva.
 *
 * Solo i buchi: se la versione nella lingua esiste gia' approvata, salta.
 * In background: e' lento come la generazione italiana, moltiplicato per lingua.
 */
class GenerateLanguageNarrationsJob implements ShouldQueue
{
    use Queueable;

    public int $timeout = 3600;
    public int $tries   = 1;

    public function __construct(
        public readonly int $placeId,
        public readonly string $language,
    ) {}

    public function handle(OllamaProvider $ai, PiperTTSService $tts): void
    {
        $lang = mb_strtolower(trim($this->language));
        if ($lang === 'it' || ! in_array($lang, ['en', 'fr', 'de', 'es'], true)) {
            Log::warning("GenerateLanguageNarrationsJob: lingua non gestita '{$lang}'");
            return;
        }

        $workIds = Work::where('place_id', $this->placeId)
            ->where('is_active', true)->pluck('id');

        // Base: le narrazioni italiane approvate (una per opera+emozione).
        $base = WorkNarration::whereIn('work_id', $workIds)
            ->where('language', 'it')
            ->where('is_approved', true)
            ->get();

        if ($base->isEmpty()) {
            Log::warning("GenerateLanguageNarrationsJob: nessuna base IT approvata per luogo {$this->placeId}");
            return;
        }

        $works = Work::whereIn('id', $workIds)->get()->keyBy('id');

        foreach ($base as $it) {
            $exists = WorkNarration::where('work_id', $it->work_id)
                ->where('emotion_name', $it->emotion_name)
                ->where('language', $lang)->first();
            if ($exists && $exists->is_approved) {
                continue;
            }

            $work = $works->get($it->work_id);
            if (! $work) {
                continue;
            }

            $result = $ai->generateNarration([
                'work'     => $work->toArray(),
                'language' => $lang,
                'emotion'  => $it->emotion_name,
                'visual_description' => '',
            ]);
            $parsed = $result['parsed'] ?? null;
            if (! $parsed) {
                Log::warning("GenerateLanguageNarrationsJob: niente output {$work->title}/{$it->emotion_name}/{$lang}");
                continue;
            }

            $intro    = PiperTTSService::flat($parsed['intro'] ?? null);
            $observ   = PiperTTSService::flat($parsed['observation_detail'] ?? null);
            $question = PiperTTSService::flat($parsed['guide_question'] ?? null);
            $gesture  = PiperTTSService::flat($parsed['gesture'] ?? null);

            $audioText = PiperTTSService::composeSpeech($intro, $observ, $question, $gesture);
            $audioPath = $audioText !== '' ? $tts->synthesize($audioText, $it->emotion_name, $lang) : null;

            WorkNarration::updateOrCreate(
                ['work_id' => $it->work_id, 'emotion_name' => $it->emotion_name, 'language' => $lang],
                [
                    'title'              => PiperTTSService::flat($parsed['title'] ?? null),
                    'intro'              => $intro,
                    'observation_detail' => $observ,
                    'guide_question'     => $question,
                    'gesture'            => $gesture,
                    'audio_text'         => $audioText,
                    'safety_note'        => PiperTTSService::flat($parsed['safety_note'] ?? null),
                    'audio_path'         => $audioPath,
                    'is_approved'        => true,
                    'model_used'         => $result['model'] ?? config('services.ollama.model'),
                    'generated_at'       => now(),
                ]
            );
        }

        Log::info("GenerateLanguageNarrationsJob: luogo {$this->placeId} lingua {$lang} completato.");
    }
}
