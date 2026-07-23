<?php

namespace App\Http\Controllers\Api\Solo;

use App\Http\Controllers\Controller;
use App\Models\Emotion;
use App\Models\Path;
use App\Models\Place;
use App\Models\SoloSession;
use App\Services\EmotionResolver;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SoloSessionController extends Controller
{
    public function __construct(private EmotionResolver $emotionResolver) {}

    public function start(Request $request)
    {
        $request->validate([
            'place_id'         => 'required|exists:places,id',
            'language'         => 'sometimes|string|max:5',
            'duration_minutes' => 'sometimes|integer|in:15,30,45,60',
        ]);

        $place = Place::findOrFail($request->place_id);

        if (! $place->is_active) {
            return response()->json(['message' => 'Luogo non disponibile.'], 422);
        }

        $session = SoloSession::create([
            'place_id'         => $place->id,
            'anonymous_token'  => Str::random(40),
            'language'         => $request->language ?? 'it',
            'duration_minutes' => $request->duration_minutes ?? 30,
            'status'           => 'active',
        ]);

        return response()->json([
            'session_token' => $session->anonymous_token,
            'place'         => [
                'id'   => $place->id,
                'name' => $place->name,
            ],
        ], 201);
    }

    public function storeAnswers(Request $request, string $session)
    {
        $soloSession = SoloSession::where('anonymous_token', $session)->firstOrFail();

        $request->validate([
            'answers' => 'required|array|min:1',
            'answers.*.question_id' => 'required|integer',
            'answers.*.emotion_tag' => 'required|string',
            'answers.*.intensity'   => 'required|integer|between:1,5',
        ]);

        $dominantEmotion = $this->emotionResolver->resolve($request->answers);

        $path = Path::where('place_id', $soloSession->place_id)
            ->where('is_validated', true)
            ->where('is_active', true)
            ->where(function ($q) use ($dominantEmotion) {
                $q->where('start_emotion_id', optional($dominantEmotion)->id)
                  ->orWhereNull('start_emotion_id');
            })
            ->orderByDesc('is_template')
            ->first();

        $soloSession->update([
            'answers'             => $request->answers,
            'dominant_emotion_id' => optional($dominantEmotion)->id,
            'path_id'             => optional($path)->id,
        ]);

        return response()->json([
            'dominant_emotion' => $dominantEmotion ? [
                'id'        => $dominantEmotion->id,
                'name'      => $dominantEmotion->name,
                'safe_copy' => $dominantEmotion->safe_copy,
                'color'     => $dominantEmotion->color,
            ] : null,
            'path_assigned' => (bool) $path,
        ]);
    }

    public function getPath(string $session)
    {
        $soloSession = SoloSession::where('anonymous_token', $session)
            ->with([
                'path.steps.work.room',
                'path.steps.detail',
                'path.steps.sensoryTrigger.sensoryItem',
                'dominantEmotion',
            ])
            ->firstOrFail();

        if (! $soloSession->path) {
            return response()->json(['message' => 'Nessun percorso disponibile.'], 404);
        }

        $path = $soloSession->path;

        return response()->json([
            'path' => [
                'id'               => $path->id,
                'title'            => $path->title,
                'duration_minutes' => $path->duration_minutes,
                'target_direction' => $path->target_direction,
                'steps'            => $path->steps->map(fn ($step) => [
                    'id'          => $step->id,
                    'order_index' => $step->order_index,
                    'emotion_name'=> $step->emotion_name,
                    'instruction' => $step->instruction,
                    'question'    => $step->question,
                    'gesture'     => $step->gesture,
                    'work'        => $step->work ? [
                        'id'          => $step->work->id,
                        'title'       => $step->work->title,
                        'author'      => $step->work->author,
                        'period'      => $step->work->period,
                        'image_path'  => $step->work->image_path ?: null,
                        'room_id'     => $step->work->room_id,
                        'room_name'   => $step->work->room?->name,
                        'room_floor'  => $step->work->room?->floor,
                    ] : null,
                    'detail'         => $step->detail ? [
                        'id'                   => $step->detail->id,
                        'title'                => $step->detail->title,
                        'description'          => $step->detail->description,
                        'observation_prompt'   => $step->detail->observation_prompt,
                        'audio_path'           => $step->detail->audio_path
                            ? (str_starts_with($step->detail->audio_path, 'http')
                                ? $step->detail->audio_path
                                : url('/storage/' . $step->detail->audio_path))
                            : null,
                        'audio_transcription'  => $step->detail->audio_transcription,
                        'emotion_tags'         => $step->detail->emotion_tags,
                    ] : null,
                    'sensory_trigger' => $step->sensoryTrigger ? [
                        'trigger_mode'        => $step->sensoryTrigger->trigger_mode,
                        'instruction_for_guide'=> $step->sensoryTrigger->instruction_for_guide,
                        'item' => $step->sensoryTrigger->sensoryItem ? [
                            'name'         => $step->sensoryTrigger->sensoryItem->name,
                            'type'         => $step->sensoryTrigger->sensoryItem->type,
                            'description'  => $step->sensoryTrigger->sensoryItem->description,
                            'safety_notes' => $step->sensoryTrigger->sensoryItem->safety_notes,
                        ] : null,
                    ] : null,
                ]),
            ],
            'dominant_emotion' => $soloSession->dominantEmotion ? [
                'id'        => $soloSession->dominantEmotion->id,
                'name'      => $soloSession->dominantEmotion->name,
                'safe_copy' => $soloSession->dominantEmotion->safe_copy,
                'color'     => $soloSession->dominantEmotion->color,
            ] : null,
        ]);
    }

    public function stepDone(Request $request, string $session, int $step)
    {
        $soloSession = SoloSession::where('anonymous_token', $session)->firstOrFail();

        $soloSession->update(['current_step_index' => $step]);

        return response()->json(['current_step_index' => $step]);
    }

    public function storeFinal(Request $request, string $session)
    {
        $soloSession = SoloSession::where('anonymous_token', $session)->firstOrFail();

        $request->validate([
            'final_word' => 'required|string|max:100',
        ]);

        $soloSession->update([
            'final_word'   => $request->final_word,
            'status'       => 'completed',
            'completed_at' => now(),
        ]);

        return response()->json([
            'message'    => 'Grazie per aver visitato con SENTIMI.',
            'final_word' => $soloSession->final_word,
        ]);
    }
}
