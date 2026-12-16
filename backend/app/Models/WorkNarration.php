<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkNarration extends Model
{
    public const TEXT_FIELDS = ['title', 'intro', 'observation_detail', 'guide_question', 'gesture', 'audio_text', 'safety_note'];

    protected $fillable = [
        'work_id', 'emotion_name', 'language',
        'title', 'intro', 'observation_detail', 'guide_question',
        'gesture', 'audio_text', 'safety_note', 'audio_path',
        'is_approved', 'approved_by', 'approved_at', 'model_used', 'generated_at',
    ];

    protected $casts = [
        'is_approved'  => 'boolean',
        'generated_at' => 'datetime',
        'approved_at'  => 'datetime',
    ];

    protected static function booted(): void
    {
        static::updating(function (self $narration) {
            if ($narration->isDirty(self::TEXT_FIELDS)) {
                $narration->forceFill([
                    'is_approved' => false, 'approved_by' => null, 'approved_at' => null,
                    'audio_path' => null,
                ]);
            }
        });
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_approved', true)->whereNotNull('approved_by')->whereNotNull('approved_at');
    }

    public function isPublished(): bool
    {
        return $this->is_approved && $this->approved_by !== null && $this->approved_at !== null;
    }

    public function revision(): string
    {
        return hash('sha256', json_encode($this->only(self::TEXT_FIELDS), JSON_THROW_ON_ERROR));
    }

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
