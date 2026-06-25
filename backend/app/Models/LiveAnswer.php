<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LiveAnswer extends Model
{
    use HasFactory;

    protected $fillable = [
        'session_id', 'participant_id', 'question_id',
        'answer_value', 'emotion_tag', 'intensity',
    ];

    public function session()
    {
        return $this->belongsTo(LiveSession::class, 'session_id');
    }

    public function participant()
    {
        return $this->belongsTo(LiveParticipant::class, 'participant_id');
    }
}
