<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LiveSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'leader_id', 'leader_type', 'title', 'status',
        'access_code', 'duration_minutes', 'dominant_emotion_id',
        'target_direction', 'path_id', 'current_step_index',
        'started_at', 'ended_at', 'itinerary',
    ];

    protected $casts = [
        'started_at'  => 'datetime',
        'ended_at'    => 'datetime',
        'itinerary'   => 'array',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function leader()
    {
        return $this->belongsTo(User::class, 'leader_id');
    }

    public function dominantEmotion()
    {
        return $this->belongsTo(Emotion::class, 'dominant_emotion_id');
    }

    public function path()
    {
        return $this->belongsTo(Path::class);
    }

    public function participants()
    {
        return $this->hasMany(LiveParticipant::class, 'session_id');
    }

    public function answers()
    {
        return $this->hasMany(LiveAnswer::class, 'session_id');
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
