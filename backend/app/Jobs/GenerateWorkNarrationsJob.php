<?php

namespace App\Jobs;

use App\Models\Emotion;
use App\Models\Work;
use App\Models\WorkNarration;
use App\Services\OllamaProvider;
use App\Services\PiperTTSService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class GenerateWorkNarrationsJob implements ShouldQueue
{
    use Queueable;

    public int $timeout = 600; // 10 minuti max (N emozioni × ~60s)
    public int $tries   = 1;

    public function __construct(
        public readonly int $workId,
        public readonly bool $overwrite = false,
        public readonly ?float $temperature = null,
    ) {}

    public function handle(OllamaProvider $ai, PiperTTSService $tts): void
    {
        if ($this->temperature !== null) {
            $ai->setTemperature($this->temperature);
        }

        $work = Work::with(['details', 'room'])->findOrFail($this->workId);

        $emotions = Emotion::orderBy('sort_order')
            ->orderBy('name')
            ->pluck('name')
            ->toArray();

        if (empty($emotions)) {
            // Fallback: emozioni di default se la tabella è vuota
            $emotions = ['meraviglia', 'quiete', 'tensione', 'apertura', 'malinconia', 'curiosità'];
        }

        // Analisi visiva dell'immagine con moondream (una sola volta per tutte le emozioni)
        $visualDescription = '';
        if (! empty($work->image_path)) {
            $relPath = ltrim(preg_replace('#^/storage/#', '', $work->image_path), '/');
            $absPath = storage_path('app/public/' . $relPath);
            $visualDescription = $ai->analyzeImage($absPath);
            if ($visualDescription) {
                Log::info("GenerateWorkNarrationsJob vision ok [{$work->title}]: " . mb_substr($visualDescription, 0, 100) . '…');
            }
        }

        $context = ['work' => $work->toArray(), 'language' => 'it', 'visual_description' => $visualDescription];

        foreach ($emotions as $emotionName) {
            // Salta se già esiste e non si vuole sovrascrivere
            $existing = WorkNarration::where('work_id', $this->workId)
                ->where('emotion_name', $emotionName)
                ->where('language', 'it')
                ->first();

            if ($existing && ! $this->overwrite) {
                continue;
            }

            $context['emotion'] = $emotionName;

            try {
                $result = $ai->generateNarration($context);
                $parsed = $result['parsed'] ?? null;

                if (! $parsed || ($result['is_fallback'] ?? false)) {
                    Log::warning("GenerateWorkNarrationsJob: nessun JSON valido per {$work->title} / {$emotionName}");
                    continue;
                }

                // Testo audio completo (intro+osservazione+domanda+gesto) e tono
                // in base all'emozione della narrazione.
                $audioText = \App\Services\PiperTTSService::composeSpeech(
                    \App\Services\PiperTTSService::flat($parsed['intro'] ?? null),
                    \App\Services\PiperTTSService::flat($parsed['observation_detail'] ?? null),
                    \App\Services\PiperTTSService::flat($parsed['guide_question'] ?? null),
                    \App\Services\PiperTTSService::flat($parsed['gesture'] ?? null),
                );
                $audioPath = $audioText !== '' ? $tts->synthesize($audioText, $emotionName, 'it') : null;

                WorkNarration::updateOrCreate(
                    ['work_id' => $this->workId, 'emotion_name' => $emotionName, 'language' => 'it'],
                    [
                        'title'              => $parsed['title']              ?? null,
                        'intro'              => $parsed['intro']              ?? null,
                        'observation_detail' => $parsed['observation_detail'] ?? null,
                        'guide_question'     => $parsed['guide_question']     ?? null,
                        'gesture'            => $parsed['gesture']            ?? null,
                        'audio_text'         => $audioText,
                        'safety_note'        => $parsed['safety_note']        ?? null,
                        'audio_path'         => $audioPath,
                        'is_approved'        => false,
                        'model_used'         => $result['model']              ?? null,
                        'generated_at'       => now(),
                    ]
                );
            } catch (\Throwable $e) {
                Log::error("GenerateWorkNarrationsJob error ({$work->title} / {$emotionName}): " . $e->getMessage());
            }
        }
    }
}
