<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Registro dei token-ponte SSO gia' consumati (enforcement single-use): un
 * token-ponte equivale a una password valida per pochi secondi.
 */
class UsedSsoToken extends Model
{
    protected $table = 'used_sso_tokens';
    protected $primaryKey = 'jti';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $fillable = ['jti', 'consumed_at'];
}
