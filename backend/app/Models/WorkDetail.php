<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'work_id', 'title', 'description', 'emotion_tags',
        'observation_prompt', 'audio_path', 'audio_transcription',
        'sort_order', 'is_validated',
    ];

    protected $casts = [
        'emotion_tags'  => 'array',
        'is_validated'  => 'boolean',
    ];

    public function work()
    {
        return $this->belongsTo(Work::class);
    }
}
