<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Emotion;
use App\Models\Path;
use App\Models\PathStep;
use App\Models\Place;
use App\Models\Work;
use App\Models\WorkNarration;

/**
 * Genera percorsi emotivi in automatico a partire dalle narrazioni AI
 * approvate delle opere di un luogo. Per ogni emozione che ha almeno una
 * narrazione approvata crea (o rigenera) un percorso i cui step sono le opere
 * con quella narrazione. Idempotente: rilanciarlo aggiorna i percorsi "auto"
 * senza duplicare ne' toccare quelli creati a mano dal curatore.
 */
class PathGenerationController extends Controller
{
    private const TITLE_PREFIX = 'Percorso emozionale — ';

    public function generate(Place $place)
    {
        $workIds = Work::where('place_id', $place->id)
            ->where('is_active', true)
            ->pluck('id');

        if ($workIds->isEmpty()) {
            return response()->json([
                'message' => 'Il luogo non ha opere attive.',
                'paths_created' => 0, 'steps_created' => 0,
            ], 422);
        }

        // Narrazioni approvate, raggruppate per emozione, ordinate per opera
        $byEmotion = WorkNarration::where('is_approved', true)
            ->whereIn('work_id', $workIds)
            ->orderBy('work_id')
            ->get()
            ->groupBy('emotion_name');

        if ($byEmotion->isEmpty()) {
            return response()->json([
                'message' => 'Nessuna narrazione approvata. Genera e approva le narrazioni delle opere, poi riprova.',
                'paths_created' => 0, 'steps_created' => 0,
            ], 422);
        }

        $emotionIds = Emotion::pluck('id', 'name');        // name => id
        $works      = Work::whereIn('id', $workIds)->with('room')->get()->keyBy('id');

        $pathsCreated = 0;
        $stepsCreated = 0;

        foreach ($byEmotion as $emotionName => $narrations) {
            $title = self::TITLE_PREFIX . mb_convert_case($emotionName, MB_CASE_TITLE, 'UTF-8');

            $path = Path::updateOrCreate(
                ['place_id' => $place->id, 'title' => $title],
                [
                    'start_emotion_id' => $emotionIds[$emotionName] ?? null,
                    'target_direction' => $emotionName,
                    'duration_minutes' => max(10, $narrations->count() * 5),
                    'audience_type'    => 'general',
                    'is_template'      => false,
                    'is_validated'     => true,
                    'is_active'        => true,
                ]
            );

            // Ricostruisco gli step da zero (idempotenza)
            $path->steps()->delete();

            $order = 0;
            foreach ($narrations as $n) {
                $work = $works->get($n->work_id);
                if (! $work) {
                    continue;
                }
                $room = $work->room?->name;
                $instruction = $room
                    ? "Nella {$room}, fermati davanti a «{$work->title}»."
                    : "Fermati davanti a «{$work->title}».";

                PathStep::create([
                    'path_id'     => $path->id,
                    'work_id'     => $work->id,
                    'order_index' => $order++,
                    'instruction' => $instruction,
                    'question'    => $n->guide_question,
                    'gesture'     => $n->gesture,
                ]);
                $stepsCreated++;
            }

            $pathsCreated++;
        }

        return response()->json([
            'message'       => "Creati {$pathsCreated} percorsi ({$stepsCreated} tappe) dalle narrazioni approvate.",
            'paths_created' => $pathsCreated,
            'steps_created' => $stepsCreated,
        ]);
    }
}
