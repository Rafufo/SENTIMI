<?php

namespace App\Console\Commands;

use App\Models\Work;
use App\Models\WorkNarration;
use App\Services\PiperTTSService;
use Illuminate\Console\Command;

/**
 * Ricompone il testo audio completo (intro + osservazione + domanda guida +
 * gesto) e risintetizza l'audio con il tono/velocita' dell'emozione della
 * narrazione. Serve per aggiornare le narrazioni gia' esistenti dopo le
 * modifiche al TTS (piu' lento, tono per emozione, testo intero).
 */
class ResynthNarrationAudioCommand extends Command
{
    protected $signature = 'narrations:resynth
        {--place= : limita alle opere di un luogo}
        {--work= : limita a un singolo work_id}';

    protected $description = 'Ricompone il testo completo e risintetizza l\'audio col tono dell\'emozione';

    public function handle(PiperTTSService $tts): int
    {
        if (! $tts->isAvailable()) {
            $this->error('TTS non disponibile.');
            return self::FAILURE;
        }

        $q = WorkNarration::query();
        if ($this->option('work')) {
            $q->where('work_id', (int) $this->option('work'));
        } elseif ($this->option('place')) {
            $ids = Work::where('place_id', (int) $this->option('place'))->pluck('id');
            $q->whereIn('work_id', $ids);
        }

        $rows = $q->get();
        $this->info("Narrazioni da risintetizzare: {$rows->count()}");

        $ok = 0; $ko = 0;
        foreach ($rows as $n) {
            $full = PiperTTSService::composeSpeech(
                $n->intro, $n->observation_detail, $n->guide_question, $n->gesture
            );
            if ($full === '') {
                $this->warn("  vuota  #{$n->id} work={$n->work_id} {$n->emotion_name}");
                $ko++;
                continue;
            }
            $path = $tts->synthesize($full, $n->emotion_name, $n->language ?? 'it');
            if ($path) {
                $n->audio_text = $full;
                $n->audio_path = $path;
                $n->save();
                $ok++;
                $this->line("  ok  #{$n->id} {$n->emotion_name} -> {$path}");
            } else {
                $ko++;
                $this->warn("  ko  #{$n->id} {$n->emotion_name}");
            }
        }

        $this->info("Fatto: {$ok} risintetizzate, {$ko} saltate.");
        return self::SUCCESS;
    }
}
