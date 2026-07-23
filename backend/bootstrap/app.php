<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Dietro Caddy: senza questo Laravel ignora X-Forwarded-Proto e genera
        // URL assoluti in http:// (redirect, asset, link nelle email).
        // I container non pubblicano porte: l'unico ingresso e' il proxy.
        $middleware->trustProxies(at: '*');

        // Il consumo del token-ponte SSO non puo' passare dalla verifica CSRF.
        // EnsureFrontendRequestsAreStateful (sotto) rende stateful le chiamate
        // dallo stesso dominio, quindi Laravel pretende un cookie XSRF-TOKEN;
        // ma qui l'utente ATTERRA da BCplatform su una pagina appena caricata,
        // senza alcuna sessione precedente, e la POST veniva respinta con 419
        // prima ancora di raggiungere il controller. Il sintomo era fuorviante:
        // il frontend mostrava "token SSO scaduto o non valido" mentre il token
        // non era mai stato nemmeno letto.
        //
        // Escluderlo non indebolisce nulla: la credenziale e' il JWT stesso,
        // firmato, monouso (jti registrato) e con scadenza breve. Il CSRF
        // protegge dall'uso implicito di una sessione gia' attiva, che qui per
        // definizione non esiste ancora.
        $middleware->validateCsrfTokens(except: [
            'api/auth/sso-consume',
            // Flusso visitatore anonimo: nessuna sessione, l'identita' e' un
            // anonymous_token esplicito nel corpo/URL, non un cookie. Il CSRF
            // protegge dall'uso implicito di una sessione gia' attiva -- che qui
            // per definizione non esiste -- e respingeva le POST con 419 prima
            // ancora del controller. Stessa logica dell'esclusione SSO sopra.
            'api/solo/*',
            'api/ai/generate-narration',
            'api/ai/generate-final-card',
            'api/live-sessions/*/join',
            'api/live-sessions/*/answers',
        ]);

        $middleware->api(prepend: [
            \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        ]);

        $middleware->alias([
            'role'       => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();
