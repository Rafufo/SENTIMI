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
use Illuminate\Support\Facades\DB;
use Illuminate\Database\UniqueConstraintViolationException;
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
        $request->validate(['token' => 'required|string|max:8192']);

        $secret = config('services.sso_bridge.secret');
        abort_unless(is_string($secret) && $secret !== '', 503, 'Accesso SSO non disponibile.');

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
        $subject = $payload->sub ?? null;
        abort_unless(is_string($jti) && $jti !== '' && strlen($jti) <= 64
            && is_numeric($payload->exp ?? null)
            && is_string($subject) && strlen($subject) <= 255 && filter_var(trim($subject), FILTER_VALIDATE_EMAIL),
            401, 'Token SSO non valido.');
        $email = strtolower(trim($subject));

        try {
            [$user, $token] = DB::transaction(function () use ($jti, $email, $payload) {
                UsedSsoToken::create(['jti' => $jti]);
                $name = $payload->name ?? $email;
                $user = User::firstOrCreate(['email' => $email], [
                    'name' => is_string($name) ? Str::limit($name, 255, '') : $email,
                    'password' => Hash::make(Str::random(32)),
                ]);
                if ($user->wasRecentlyCreated) {
                    $user->assignRole('admin');
                }
                return [$user, $user->createToken('sentimi-token')->plainTextToken];
            });
        } catch (UniqueConstraintViolationException) {
            return response()->json(['message' => 'Token SSO già utilizzato.'], 401);
        }

        return response()->json([
            'token' => $token,
            'user'  => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'place_id' => $user->place_id,
            ],
        ]);
    }
}
