<?php

namespace App\Jobs;

use App\Models\WorkNarration;
use App\Services\PiperTTSService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Ri-sintetizza l'audio TTS di UNA narrazione a partire dal suo audio_text.
 *
 * Cancella il vecchio file audio e ne crea uno nuovo: usato quando la
 * narrazione viene modificata e salvata (il testo cambia -> l'audio va rifatto)
 * e dal pulsante "genera audio" a livello di opera.
 *
 * In coda e non sincrono: su CPU la sintesi di una scheda richiede secondi o
 * minuti, e una PUT che aspetta tanto verrebbe interrotta dal proxy.
 */
class SynthesizeNarrationAudioJob implements ShouldQueue
{
    use Queueable;

    public int $timeout = 600;
    public int $tries   = 1;

    public function __construct(public readonly int $narrationId) {}

    public function handle(PiperTTSService $tts): void
    {
        $narration = WorkNarration::find($this->narrationId);
        if (! $narration) {
            return;
        }

        $oldPath = $narration->audio_path;
        $text = trim((string) $narration->audio_text);
        if ($text === '') {
            return;
        }

        try {
            $path = $tts->synthesize($text, $narration->emotion_name, $narration->language ?: 'it');
            if (!$path) {
                return;
            }
            $updated = WorkNarration::whereKey($narration->id)
                ->where('audio_text', $narration->audio_text)
                ->where('audio_path', $oldPath)
                ->update(['audio_path' => $path]);
            if (!$updated) {
                Storage::disk('public')->delete($path);
            } elseif ($oldPath && $oldPath !== $path) {
                Storage::disk('public')->delete($oldPath);
            }
        } catch (\Throwable $e) {
            Log::error("SynthesizeNarrationAudioJob error (narration {$this->narrationId}): " . $e->getMessage());
        }

    }
}
