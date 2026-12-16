<?php

namespace App\Services;

use App\Models\WorkNarration;
use Illuminate\Support\Collection;

class PublishedNarrations
{
    public function forSteps(iterable $steps, string $language, ?string $defaultEmotion = null): Collection
    {
        $steps = collect($steps);
        $workIds = $steps->map(fn ($step) => data_get($step, 'work_id') ?? data_get($step, 'work.id'))->filter()->unique();
        if ($workIds->isEmpty()) {
            return collect();
        }

        $published = WorkNarration::published()->whereIn('work_id', $workIds)->where('language', $language)
            ->whereHas('work', fn ($query) => $query->where('is_active', true)->where('is_validated', true))
            ->get()->groupBy('work_id');

        return $steps->mapWithKeys(function ($step) use ($published, $defaultEmotion) {
            $workId = data_get($step, 'work_id') ?? data_get($step, 'work.id');
            $emotion = data_get($step, 'emotion_name') ?: ($defaultEmotion ?: 'apertura');
            $narration = $published->get($workId)?->firstWhere('emotion_name', $emotion);
            return $narration ? [data_get($step, 'id') => $narration] : [];
        });
    }
}
