<?php

return [

    'mailgun'  => ['domain' => env('MAILGUN_DOMAIN'), 'secret' => env('MAILGUN_SECRET'), 'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net')],
    'postmark' => ['token' => env('POSTMARK_TOKEN')],
    'ses'      => ['key' => env('AWS_ACCESS_KEY_ID'), 'secret' => env('AWS_SECRET_ACCESS_KEY'), 'region' => env('AWS_DEFAULT_REGION', 'us-east-1')],

    'piper' => [
        'bin'     => env('PIPER_BIN', ''),
        'model'   => env('PIPER_MODEL', ''),
        'config'  => env('PIPER_CONFIG', ''),
        'timeout' => (int) env('PIPER_TIMEOUT', 60),
        'url'          => env('TTS_URL', ''),
        'voice'        => env('TTS_VOICE', 'it_IT-paola-medium'),
        'http_timeout' => (int) env('TTS_TIMEOUT', 300),
    ],

    'sso_bridge' => [
        // Segreto dedicato per il ponte SSO da BCplatform (JIT provisioning).
        // MAI lo stesso segreto usato per le sessioni interne Sanctum.
        // Deve essere identico a quello configurato sull'hub BCplatform.
        'secret'   => env('SSO_BRIDGE_SECRET', 'dev-bridge-secret-change-in-production'),
        'issuer'   => env('SSO_BRIDGE_ISSUER', 'bcplatform'),
        'audience' => env('SSO_AUDIENCE', 'sentimi'),
    ],

    'ollama' => [
        'base_url'       => env('OLLAMA_BASE_URL', 'http://localhost:11434'),
        'model'          => env('OLLAMA_MODEL', 'qwen2.5:7b'),
        'vision_model'   => env('OLLAMA_VISION_MODEL', 'moondream'),
        'temperature'    => (float) env('AI_TEMPERATURE', 0.4),
        'max_tokens'     => (int) env('AI_MAX_TOKENS', 1200),
        'rag_enabled'    => (bool) env('AI_ENABLE_RAG', true),
        'fallback_static'=> (bool) env('AI_FALLBACK_STATIC', true),
        'timeout'        => (int) env('AI_TIMEOUT_SECONDS', 240),
        'vision_timeout' => (int) env('AI_VISION_TIMEOUT_SECONDS', 120),
    ],

];
