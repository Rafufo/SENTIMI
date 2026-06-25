<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SoloSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'anonymous_token', 'language', 'duration_minutes',
        'dominant_emotion_id', 'path_id', 'current_step_index',
        'status', 'answers', 'final_word', 'completed_at',
    ];

    protected $casts = [
        'answers'       => 'array',
        'completed_at'  => 'datetime',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function dominantEmotion()
    {
        return $this->belongsTo(Emotion::class, 'dominant_emotion_id');
    }

    public function path()
    {
        return $this->belongsTo(Path::class);
    }
}
