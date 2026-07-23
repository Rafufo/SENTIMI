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

    public function __construct()
    {
        $this->bin     = (string) config('services.piper.bin', '');
        $this->model   = (string) config('services.piper.model', '');
        $this->config  = (string) config('services.piper.config', '');
        $this->timeout = (int) config('services.piper.timeout', 60);
        // Microservizio HTTP condiviso (Piper gira su glibc, le immagini app su
        // musl: non puo' stare nell'immagine). Se configurato, ha la precedenza.
        $this->url         = rtrim((string) config('services.piper.url', ''), '/');
        $this->voice       = (string) config('services.piper.voice', 'it_IT-paola-medium');
        $this->httpTimeout = (int) config('services.piper.http_timeout', 300);
    }

    public function isAvailable(): bool
    {
        if ($this->url !== '') {
            return true;
        }
        return $this->bin !== '' && file_exists($this->bin) && file_exists($this->model);
    }

    /**
     * Synthesizes text → returns the relative storage path (e.g. "tts/abc123.mp3")
     * so callers can persist it and build URLs later via url('storage/' . $path).
     * Returns null when TTS is unavailable or generation fails.
     */
    public function synthesize(string $text): ?string
    {
        $text = trim($text);
        if ($text === '') {
            return null;
        }

        // Preferisci il microservizio HTTP quando c'e'; il binario locale resta
        // come fallback per ambienti dove Piper e' installato nativamente.
        if ($this->url !== '') {
            return $this->synthesizeHttp($text);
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

    /**
     * Sintesi via microservizio HTTP (POST /synthesize → bytes mp3).
     * Cache per hash del testo+voce: la stessa narrazione non si risintetizza.
     */
    private function synthesizeHttp(string $text): ?string
    {
        $cacheKey = hash('sha256', $text . '|' . $this->voice . '|mp3');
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
                    'text'   => $text,
                    'voice'  => $this->voice,
                    'format' => 'mp3',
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
            Log::info('PiperTTS HTTP: ' . basename($absPath) . ' (' . strlen($bytes) . 'B)');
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

        $spec = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ];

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
