<?php

namespace App\Console\Commands;

use App\Models\WorkNarration;
use App\Services\PiperTTSService;
use Illuminate\Console\Command;

/**
 * Sintetizza l'audio delle narrazioni gia' generate come solo testo.
 * Le narrazioni nascono con audio_text popolato ma audio_path null quando il
 * TTS non era ancora agganciato: questo comando colma il divario senza
 * rigenerare il testo (nessuna nuova chiamata a Ollama).
 */
class BackfillNarrationAudioCommand extends Command
{
    protected $signature = 'narrations:backfill-audio
        {--work= : limita a un singolo work_id}
        {--force : risintetizza anche se audio_path e\' gia\' presente}';

    protected $description = 'Genera l\'audio TTS per le narrazioni che hanno testo ma non file audio';

    public function handle(PiperTTSService $tts): int
    {
        if (! $tts->isAvailable()) {
            $this->error('TTS non disponibile (ne\' microservizio ne\' binario configurato).');
            return self::FAILURE;
        }

        $q = WorkNarration::query()
            ->whereNotNull('audio_text')
            ->where('audio_text', '!=', '');

        if (! $this->option('force')) {
            $q->where(fn ($w) => $w->whereNull('audio_path')->orWhere('audio_path', ''));
        }
        if ($this->option('work')) {
            $q->where('work_id', (int) $this->option('work'));
        }

        $rows = $q->get();
        $this->info("Narrazioni da sintetizzare: {$rows->count()}");

        $ok = 0; $ko = 0;
        foreach ($rows as $n) {
            $path = $tts->synthesize((string) $n->audio_text);
            if ($path) {
                $n->audio_path = $path;
                $n->save();
                $ok++;
                $this->line("  ok  #{$n->id} work={$n->work_id} {$n->emotion_name} -> {$path}");
            } else {
                $ko++;
                $this->warn("  ko  #{$n->id} work={$n->work_id} {$n->emotion_name}");
            }
        }

        $this->info("Fatto: {$ok} sintetizzate, {$ko} fallite.");
        return self::SUCCESS;
    }
}
