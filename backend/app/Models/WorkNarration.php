<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkNarration extends Model
{
    protected $fillable = [
        'work_id', 'emotion_name', 'language',
        'title', 'intro', 'observation_detail', 'guide_question',
        'gesture', 'audio_text', 'safety_note', 'audio_path',
        'is_approved', 'model_used', 'generated_at',
    ];

    protected $casts = [
        'is_approved'  => 'boolean',
        'generated_at' => 'datetime',
    ];

    public function work(): BelongsTo
    {
        return $this->belongsTo(Work::class);
    }

    public function toNarrationArray(): array
    {
        return [
            'title'              => $this->title,
            'intro'              => $this->intro,
            'observation_detail' => $this->observation_detail,
            'guide_question'     => $this->guide_question,
            'gesture'            => $this->gesture,
            'audio_text'         => $this->audio_text,
            'safety_note'        => $this->safety_note,
            'audio_url'          => $this->audio_path ? url('storage/' . $this->audio_path) : null,
        ];
    }
}
