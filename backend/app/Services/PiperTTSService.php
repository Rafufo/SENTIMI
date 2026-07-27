<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PiperTTSService
{
    private string $bin;
    private string $model;
    private string $config;
    private int $timeout;
    private string $url;
    private string $voice;
    private int $httpTimeout;
    private float $baseSpeed;

    /**
     * Tono per emozione: [length_scale, pitch_semitoni, pausa_tra_blocchi_ms].
     *
     * Piper si deforma se stirato troppo, e il pitch shift introduce artefatti:
     * per un parlato LENTO ma PULITO teniamo la voce vicina al naturale
     * (length_scale ~1.1) e diamo la lentezza con le PAUSE (sentence_silence +
     * pausa tra i blocchi), non stirando i fonemi. Pitch a 0 = nessun artefatto.
     * Il colore emotivo resta nel ritmo: piu' lento e pause piu' ampie per gli
     * stati raccolti, piu' scorrevole per quelli aperti.
     */
    private const TONE = [
        'quiete'     => [1.18, 0.0, 1000],
        'malinconia' => [1.20, 0.0, 1050],
        'tensione'   => [1.10, 0.0,  800],
        'apertura'   => [1.10, 0.0,  800],
        'meraviglia' => [1.06, 0.0,  700],
        'curiosità'  => [1.08, 0.0,  750],
        'curiosita'  => [1.08, 0.0,  750],
    ];

    // Pausa dopo ogni frase dentro un blocco (Piper --sentence_silence):
    // e' qui che si crea la calma, senza deformare la voce.
    private const SENTENCE_SILENCE = 0.6;

    // Articolazione: valori piu' bassi dei default Piper (0.667 / 0.8) rendono
    // la pronuncia piu' netta e uniforme -- meno "lettere mangiate".
    private const NOISE_SCALE = 0.55;
    private const NOISE_W = 0.6;

    // Voce per lingua: ogni lingua ha il suo modello Piper madrelingua.
    private const VOICE_BY_LANG = [
        'it' => 'it_IT-riccardo-x_low',
        'en' => 'en_US-lessac-medium',
        'fr' => 'fr_FR-siwis-medium',
        'de' => 'de_DE-thorsten-medium',
        'es' => 'es_ES-davefx-medium',
    ];

    // Fattore di velocita' per lingua (>1 = piu' lento). riccardo legge un po'
    // svelto: rallentiamo solo l'italiano, senza toccare le altre voci.
    private const LANG_SPEED = ['it' => 1.20];

    public function __construct()
    {
        $this->bin     = (string) config('services.piper.bin', '');
        $this->model   = (string) config('services.piper.model', '');
        $this->config  = (string) config('services.piper.config', '');
        $this->timeout = (int) config('services.piper.timeout', 60);
        $this->url         = rtrim((string) config('services.piper.url', ''), '/');
        $this->voice       = (string) config('services.piper.voice', 'it_IT-paola-medium');
        $this->httpTimeout = (int) config('services.piper.http_timeout', 300);
        // Vicino al naturale: la lentezza la danno le pause, non lo stiramento.
        $this->baseSpeed   = (float) config('services.piper.base_speed', 1.12);
    }

    public function isAvailable(): bool
    {
        if ($this->url !== '') {
            return true;
        }
        return $this->bin !== '' && file_exists($this->bin) && file_exists($this->model);
    }

    /**
     * Compone il testo che va effettivamente letto ad alta voce: non solo
     * l'intro, ma anche l'osservazione, la domanda guida e il gesto -- cosi'
     * il visitatore sente TUTTO, non solo la prima parte.
     */
    /** Appiattisce a stringa i campi che l'IA puo' restituire come array. */
    public static function flat($value): ?string
    {
        if ($value === null) {
            return null;
        }
        if (is_array($value)) {
            $parts = array_map(
                fn ($v) => is_scalar($v) ? (string) $v : json_encode($v, JSON_UNESCAPED_UNICODE),
                $value
            );
            return trim(implode("\n", $parts));
        }
        return is_scalar($value) ? (string) $value : json_encode($value, JSON_UNESCAPED_UNICODE);
    }

    public static function composeSpeech(?string $intro, ?string $observation, ?string $question, ?string $gesture): string
    {
        $parts = array_filter(
            [$intro, $observation, $question, $gesture],
            fn ($p) => is_string($p) && trim($p) !== ''
        );
        return trim(implode("\n\n", array_map('trim', $parts)));
    }

    private function voiceFor(string $language): string
    {
        return self::VOICE_BY_LANG[mb_strtolower(trim($language))] ?? $this->voice;
    }

    /**
     * Sintetizza il testo → percorso relativo in storage (es. "tts/abc.mp3").
     * $emotion sceglie tono/velocita'; $language sceglie la voce madrelingua.
     */
    public function synthesize(string $text, ?string $emotion = null, string $language = 'it'): ?string
    {
        $text = trim($text);
        if ($text === '') {
            return null;
        }

        if ($this->url !== '') {
            return $this->synthesizeHttp($text, $emotion, $this->voiceFor($language), mb_strtolower(trim($language)));
        }

        if (! $this->isAvailable()) {
            return null;
        }

        $cacheKey = hash('sha256', $text . '|' . $this->model);
        $relPath  = 'tts/' . $cacheKey . '.wav';
        $absPath  = storage_path('app/public/' . $relPath);
        if (file_exists($absPath) && filesize($absPath) > 0) {
            return $relPath;
        }
        $dir = dirname($absPath);
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        return $this->runPiper($text, $absPath) ? $relPath : null;
    }

    private function toneFor(?string $emotion): array
    {
        $key = $emotion !== null ? mb_strtolower(trim($emotion)) : '';
        return self::TONE[$key] ?? [$this->baseSpeed, 0.0, 800];
    }

    private function synthesizeHttp(string $text, ?string $emotion, string $voice, string $language = 'it'): ?string
    {
        [$speed, $pitch, $pauseMs] = $this->toneFor($emotion);
        $speed = round($speed * (self::LANG_SPEED[$language] ?? 1.0), 3);
        $ss = self::SENTENCE_SILENCE;

        $ns = self::NOISE_SCALE;
        $nw = self::NOISE_W;
        // La cache dipende da testo+voce+prosodia: parametri diversi -> file diversi.
        $cacheKey = hash('sha256', $text . '|' . $voice . "|{$speed}|{$pitch}|{$pauseMs}|{$ss}|{$ns}|{$nw}|mp3");
        $relPath  = 'tts/' . $cacheKey . '.mp3';
        $absPath  = storage_path('app/public/' . $relPath);

        if (file_exists($absPath) && filesize($absPath) > 0) {
            return $relPath;
        }

        $dir = dirname($absPath);
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        try {
            $resp = Http::timeout($this->httpTimeout)
                ->acceptJson()
                ->post($this->url . '/synthesize', [
                    'text'             => $text,
                    'voice'            => $voice,
                    'format'           => 'mp3',
                    'speed'            => $speed,
                    'pitch'            => $pitch,
                    'pause_ms'         => $pauseMs,
                    'sentence_silence' => $ss,
                    'noise_scale'      => $ns,
                    'noise_w'          => $nw,
                ]);

            if (! $resp->successful()) {
                Log::error('PiperTTS HTTP: ' . $resp->status() . ' ' . mb_substr($resp->body(), 0, 300));
                return null;
            }

            $bytes = $resp->body();
            if ($bytes === '' || strlen($bytes) === 0) {
                Log::error('PiperTTS HTTP: risposta vuota');
                return null;
            }

            file_put_contents($absPath, $bytes);
            Log::info('PiperTTS HTTP: ' . basename($absPath) . ' (' . strlen($bytes) . "B, speed={$speed} pitch={$pitch})");
            return $relPath;
        } catch (\Throwable $e) {
            Log::error('PiperTTS HTTP error: ' . $e->getMessage());
            return null;
        }
    }

    private function runPiper(string $text, string $outPath): bool
    {
        $cmd = [$this->bin, '--model', $this->model, '--output_file', $outPath];
        if ($this->config !== '' && file_exists($this->config)) {
            $cmd[] = '--config';
            $cmd[] = $this->config;
        }

        $spec = [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']];
        $proc = proc_open($cmd, $spec, $pipes);
        if (! is_resource($proc)) {
            Log::error('PiperTTS: proc_open failed — bin: ' . $this->bin);
            return false;
        }

        fwrite($pipes[0], $text);
        fclose($pipes[0]);

        $deadline = time() + $this->timeout;
        while (proc_get_status($proc)['running']) {
            if (time() > $deadline) {
                proc_terminate($proc);
                fclose($pipes[1]);
                fclose($pipes[2]);
                proc_close($proc);
                Log::error("PiperTTS: timeout after {$this->timeout}s");
                return false;
            }
            usleep(50_000);
        }

        $stderr = stream_get_contents($pipes[2]);
        fclose($pipes[1]);
        fclose($pipes[2]);
        $exit = proc_close($proc);

        if ($exit !== 0 || ! file_exists($outPath) || filesize($outPath) === 0) {
            Log::error("PiperTTS: exit={$exit} stderr=" . mb_substr((string) $stderr, 0, 300));
            return false;
        }

        Log::info('PiperTTS: ' . basename($outPath) . ' (' . filesize($outPath) . 'B)');
        return true;
    }
}
