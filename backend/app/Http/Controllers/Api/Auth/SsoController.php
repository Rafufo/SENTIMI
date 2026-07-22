<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UsedSsoToken;
use Firebase\JWT\ExpiredException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use UnexpectedValueException;

class SsoController extends Controller
{
    /**
     * Consuma il token-ponte emesso da BCplatform (JIT provisioning): crea
     * l'utente al primo accesso se non esiste, poi emette un normale token
     * Sanctum. Nessuna registrazione manuale, nessuna password condivisa tra
     * i due sistemi.
     */
    public function consume(Request $request)
    {
        $request->validate(['token' => 'required|string']);

        $secret = config('services.sso_bridge.secret');

        try {
            $payload = JWT::decode($request->token, new Key($secret, 'HS256'));
        } catch (ExpiredException $e) {
            return response()->json(['message' => 'Token SSO scaduto.'], 401);
        } catch (UnexpectedValueException $e) {
            return response()->json(['message' => 'Token SSO non valido.'], 401);
        }

        if (($payload->iss ?? null) !== config('services.sso_bridge.issuer')
            || ($payload->aud ?? null) !== config('services.sso_bridge.audience')) {
            return response()->json(['message' => 'Token SSO non valido.'], 401);
        }

        $jti = $payload->jti ?? null;
        if (! $jti || UsedSsoToken::whereKey($jti)->exists()) {
            return response()->json(['message' => "Token SSO gia' utilizzato."], 401);
        }
        UsedSsoToken::create(['jti' => $jti]);

        $email = strtolower(trim($payload->sub));
        $user = User::firstOrCreate(
            ['email' => $email],
            [
                'name'     => $payload->name ?? $email,
                // Password casuale inutilizzabile: l'account si raggiunge
                // solo tramite il ponte SSO (o un futuro reset esplicito).
                'password' => Hash::make(Str::random(32)),
            ],
        );

        // Chi arriva dal menu di BCplatform e' amministratore della propria
        // organizzazione: senza un ruolo il frontend lo instrada sulla home
        // visitatore, perche' il controllo roles.includes('admin') fallisce.
        // Assegnato SOLO se l'utente non ha ancora alcun ruolo, cosi' un
        // eventuale declassamento deciso dentro Sentimi non viene
        // sovrascritto al prossimo accesso.
        if ($user->roles()->count() === 0) {
            $user->syncRoles(['admin']);
        }

        $token = $user->createToken('sentimi-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
            ],
        ]);
    }
}
