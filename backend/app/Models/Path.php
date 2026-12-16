<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Path extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'title', 'start_emotion_id', 'target_direction',
        'duration_minutes', 'audience_type', 'visit_mode', 'is_template', 'is_validated', 'is_active',
    ];

    protected $casts = [
        'is_template'  => 'boolean',
        'is_validated' => 'boolean',
        'is_active'    => 'boolean',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function startEmotion()
    {
        return $this->belongsTo(Emotion::class, 'start_emotion_id');
    }

    public function steps()
    {
        return $this->hasMany(PathStep::class)->orderBy('order_index')->orderBy('id');
    }

    public function scopeAvailableAt(Builder $query, int $placeId): Builder
    {
        $venueWork = fn (Builder $work) => $work->where('place_id', $placeId)
            ->where('is_active', true)->where('is_validated', true);

        return $query->where('place_id', $placeId)
            ->where('is_active', true)
            ->where('is_validated', true)
            ->whereHas('steps.work', $venueWork)
            ->whereDoesntHave('steps', fn (Builder $steps) => $steps->whereNotNull('work_id')
                ->whereDoesntHave('work', $venueWork))
            ->whereDoesntHave('steps', fn (Builder $steps) => $steps->whereNotNull('detail_id')
                ->whereDoesntHave('detail', fn (Builder $detail) => $detail->whereColumn('work_details.work_id', 'path_steps.work_id')
                    ->where('is_validated', true)));
    }
}
