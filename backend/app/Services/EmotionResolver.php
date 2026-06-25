<?php

namespace App\Services;

use App\Models\Emotion;
use Illuminate\Support\Collection;

class EmotionResolver
{
    /**
     * Data un array di risposte [{emotion_tag, intensity}], restituisce l'emozione dominante.
     */
    public function resolve(array $answers): ?Emotion
    {
        if (empty($answers)) {
            return null;
        }

        // Calcola media per tag emotivo
        $scores = collect($answers)
            ->groupBy('emotion_tag')
            ->map(fn ($group) => $group->avg('intensity'))
            ->sortDesc();

        $dominantTag = $scores->keys()->first();

        if (! $dominantTag) {
            return null;
        }

        return Emotion::where('name', $dominantTag)->first();
    }

    /**
     * Versione per risposte già in formato Collection (da LiveAnswer).
     */
    public function resolveFromAnswers(Collection $answers): ?Emotion
    {
        return $this->resolve(
            $answers->map(fn ($a) => [
                'emotion_tag' => $a->emotion_tag,
                'intensity'   => $a->intensity,
            ])->toArray()
        );
    }
}
