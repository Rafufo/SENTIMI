<?php

namespace App\Http\Controllers\Api\Solo;

use App\Http\Controllers\Controller;
use App\Models\Path;
use App\Models\Place;
use App\Models\SoloSession;
use App\Services\EmotionResolver;
use App\Services\PublishedNarrations;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SoloSessionController extends Controller
{
    public function __construct(private EmotionResolver $emotionResolver, private PublishedNarrations $narrations) {}

    public function start(Request $request)
    {
        $request->validate([
            'place_id'         => 'required|exists:places,id',
            'language'         => 'sometimes|in:it,en,fr,de,es',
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
            'answers' => 'required|array|min:1|max:12',
            'answers.*.question_id' => 'required|integer|min:1|max:30|distinct',
            'answers.*.emotion_tag' => 'required|string|max:80|exists:emotions,name',
            'answers.*.answer_value' => 'sometimes|string|max:255',
            'answers.*.intensity'   => 'required|integer|between:1,5',
        ]);

        $dominantEmotion = $this->emotionResolver->resolve($request->answers);

        abort_unless($soloSession->status === 'active' && $soloSession->current_step_index === 0, 409);

        $paths = Path::availableAt($soloSession->place_id)
            ->where('duration_minutes', '<=', $soloSession->duration_minutes)
            ->where(fn ($query) => $query->whereNull('visit_mode')->orWhere('visit_mode', 'solo'))
            ->where(function ($q) use ($dominantEmotion) {
                $q->whereNull('start_emotion_id');
                if ($dominantEmotion) {
                    $q->orWhere('start_emotion_id', $dominantEmotion->id);
                }
            })
            ->orderByRaw('CASE WHEN start_emotion_id IS NULL THEN 1 ELSE 0 END')
            ->orderByDesc('duration_minutes')
            ->orderBy('id')
            ->with('steps')
            ->get();
        $path = $paths->first(fn (Path $candidate) => $this->narrations
            ->forSteps($candidate->steps, $soloSession->language, $candidate->start_emotion_id ? $dominantEmotion?->name : null)
            ->isNotEmpty());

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
                'path.steps.sensoryTrigger.sensoryItem',
                'dominantEmotion',
            ])
            ->firstOrFail();

        if (! $soloSession->path || !Path::availableAt($soloSession->place_id)->whereKey($soloSession->path_id)->exists()) {
            return response()->json(['message' => 'Nessun percorso disponibile.'], 404);
        }

        $path = $soloSession->path;
        $published = $this->narrations->forSteps($path->steps, $soloSession->language,
            $path->start_emotion_id ? $soloSession->dominantEmotion?->name : null);
        abort_if($published->isEmpty(), 404, 'Nessuna tappa approvata per questa lingua.');

        return response()->json([
            'path' => [
                'id'               => $path->id,
                'title'            => $path->title,
                'duration_minutes' => $path->duration_minutes,
                'target_direction' => $path->target_direction,
                'steps'            => $path->steps->filter(fn ($step) => $published->has($step->id))->values()->map(fn ($step) => [
                    'id'          => $step->id,
                    'order_index' => $step->order_index,
                    'emotion_name'=> $step->emotion_name,
                    'instruction' => $step->instruction,
                    'question'    => $published[$step->id]->guide_question,
                    'gesture'     => $published[$step->id]->gesture,
                    'narration'   => $published[$step->id]->toNarrationArray(),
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
        ])->header('Cache-Control', 'private, no-store');
    }

    public function stepDone(Request $request, string $session, int $step)
    {
        $soloSession = SoloSession::where('anonymous_token', $session)->firstOrFail();

        abort_unless($soloSession->status === 'active' && $step >= 0
            && $soloSession->path && $step < $soloSession->path->steps()->count(), 422);
        SoloSession::whereKey($soloSession->id)->where('status', 'active')->where('current_step_index', '<', $step)
            ->update(['current_step_index' => $step]);

        return response()->json(['current_step_index' => $soloSession->fresh()->current_step_index]);
    }

    public function storeFinal(Request $request, string $session)
    {
        $soloSession = SoloSession::where('anonymous_token', $session)->firstOrFail();

        $request->validate([
            'final_word' => 'required|string|max:100',
        ]);

        abort_unless($soloSession->path_id, 422, 'Nessun percorso assegnato.');
        SoloSession::whereKey($soloSession->id)->where('status', 'active')->update([
            'final_word'   => $request->final_word,
            'status'       => 'completed',
            'completed_at' => now(),
        ]);

        return response()->json([
            'message'    => 'Grazie per aver visitato con SENTIMI.',
            'final_word' => $soloSession->fresh()->final_word,
        ]);
    }
}
