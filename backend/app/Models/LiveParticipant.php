<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LiveParticipant extends Model
{
    use HasFactory;

    protected $fillable = ['session_id', 'anonymous_token'];

    public function session()
    {
        return $this->belongsTo(LiveSession::class, 'session_id');
    }

    public function answers()
    {
        return $this->hasMany(LiveAnswer::class, 'participant_id');
    }
}
