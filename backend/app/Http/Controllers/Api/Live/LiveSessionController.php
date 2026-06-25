<?php

namespace App\Http\Controllers\Api\Live;

use App\Http\Controllers\Controller;
use App\Models\Emotion;
use App\Models\LiveAnswer;
use App\Models\LiveParticipant;
use App\Models\LiveSession;
use App\Models\SensoryTrigger;
use App\Services\EmotionResolver;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LiveSessionController extends Controller
{
    public function __construct(private EmotionResolver $emotionResolver) {}

    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'place_id'         => 'required|exists:places,id',
            'title'            => 'required|string|max:255',
            'duration_minutes' => 'sometimes|integer|min:10|max:480',
            'path_id'          => 'sometimes|nullable|exists:paths,id',
        ]);

        // group_leader può usare solo template prevalidati
        if ($user->hasRole('group_leader') && $request->path_id) {
            $path = \App\Models\Path::find($request->path_id);
            if (! $path || ! $path->is_template || ! $path->is_validated) {
                return response()->json([
                    'message' => 'Il capogruppo può usare solo percorsi template prevalidati.',
                ], 403);
            }
        }

        $session = LiveSession::create([
            'place_id'         => $request->place_id,
            'leader_id'        => $user->id,
            'leader_type'      => $user->hasRole('internal_guide') ? 'internal_guide' : 'group_leader',
            'title'            => $request->title,
            'status'           => 'draft',
            'access_code'      => strtoupper(Str::random(6)),
            'duration_minutes' => $request->duration_minutes ?? 60,
            'path_id'          => $request->path_id,
        ]);

        return response()->json([
            'session_id'  => $session->id,
            'access_code' => $session->access_code,
            'title'       => $session->title,
            'status'      => $session->status,
        ], 201);
    }

    public function show(string $session)
    {
        $liveSession = LiveSession::where('access_code', $session)
            ->orWhere('id', is_numeric($session) ? $session : 0)
            ->with(['place', 'path.steps.work', 'dominantEmotion'])
            ->firstOrFail();

        return response()->json([
            'id'               => $liveSession->id,
            'title'            => $liveSession->title,
            'status'           => $liveSession->status,
            'place'            => [
                'id'   => $liveSession->place->id,
                'name' => $liveSession->place->name,
            ],
            'duration_minutes' => $liveSession->duration_minutes,
            'started_at'       => $liveSession->started_at,
            'participant_count'=> $liveSession->participants()->count(),
        ]);
    }

    public function join(Request $request, LiveSession $session)
    {
        if (! $session->isActive() && $session->status !== 'draft') {
            return response()->json(['message' => 'Sessione non disponibile.'], 422);
        }

        $participant = LiveParticipant::create([
            'session_id'      => $session->id,
            'anonymous_token' => Str::random(40),
        ]);

        return response()->json([
            'participant_token' => $participant->anonymous_token,
            'session_id'        => $session->id,
            'session_title'     => $session->title,
        ], 201);
    }

    public function storeAnswers(Request $request, LiveSession $session)
    {
        $request->validate([
            'participant_token' => 'required|string',
            'answers'           => 'required|array|min:1',
            'answers.*.question_id' => 'required|integer',
            'answers.*.emotion_tag' => 'required|string',
            'answers.*.intensity'   => 'required|integer|between:1,5',
        ]);

        $participant = LiveParticipant::where('anonymous_token', $request->participant_token)
            ->where('session_id', $session->id)
            ->firstOrFail();

        foreach ($request->answers as $answer) {
            LiveAnswer::updateOrCreate(
                [
                    'session_id'     => $session->id,
                    'participant_id' => $participant->id,
                    'question_id'    => $answer['question_id'],
                ],
                [
                    'answer_value' => $answer['answer_value'] ?? $answer['emotion_tag'],
                    'emotion_tag'  => $answer['emotion_tag'],
                    'intensity'    => $answer['intensity'],
                ]
            );
        }

        return response()->json(['message' => 'Risposte registrate.']);
    }

    public function aggregate(LiveSession $session)
    {
        $this->authorize('view', $session);

        $answers = LiveAnswer::where('session_id', $session->id)->get();

        if ($answers->isEmpty()) {
            return response()->json([
                'participant_count' => $session->participants()->count(),
                'aggregate'         => null,
                'dominant_emotion'  => null,
            ]);
        }

        $grouped = $answers->groupBy('emotion_tag');
        $emotionAverages = $grouped->map(function ($group) {
            return round($group->avg('intensity'), 2);
        })->sortDesc();

        $dominantTag = $emotionAverages->keys()->first();
        $emotion = Emotion::where('name', $dominantTag)->first();

        return response()->json([
            'participant_count' => $session->participants()->count(),
            'aggregate'         => $emotionAverages,
            'dominant_emotion'  => $emotion ? [
                'id'        => $emotion->id,
                'name'      => $emotion->name,
                'safe_copy' => $emotion->safe_copy,
                'color'     => $emotion->color,
            ] : ['name' => $dominantTag],
        ]);
    }

    public function start(Request $request, LiveSession $session)
    {
        $this->authorize('update', $session);

        $session->update([
            'status'     => 'active',
            'started_at' => now(),
        ]);

        // Calcola e salva emozione dominante dal questionario iniziale
        $answers = LiveAnswer::where('session_id', $session->id)->get();
        if ($answers->isNotEmpty()) {
            $dominant = $this->emotionResolver->resolveFromAnswers($answers);
            if ($dominant) {
                $session->update(['dominant_emotion_id' => $dominant->id]);
            }
        }

        return response()->json(['status' => 'active', 'started_at' => $session->started_at]);
    }

    public function nextStep(Request $request, LiveSession $session)
    {
        $this->authorize('update', $session);

        $newIndex = $session->current_step_index + 1;
        $session->update(['current_step_index' => $newIndex]);

        return response()->json(['current_step_index' => $newIndex]);
    }

    public function activateTrigger(Request $request, LiveSession $session, SensoryTrigger $trigger)
    {
        $this->authorize('update', $session);

        // Per MVP: registra l'attivazione e restituisce istruzione per la guida
        return response()->json([
            'triggered'              => true,
            'instruction_for_guide'  => $trigger->instruction_for_guide,
            'item'                   => [
                'name'         => $trigger->sensoryItem->name,
                'type'         => $trigger->sensoryItem->type,
                'safety_notes' => $trigger->sensoryItem->safety_notes,
            ],
        ]);
    }

    public function close(Request $request, LiveSession $session)
    {
        $this->authorize('update', $session);

        $request->validate([
            'final_word' => 'sometimes|string|max:200',
        ]);

        $session->update([
            'status'   => 'closed',
            'ended_at' => now(),
        ]);

        return response()->json(['status' => 'closed', 'ended_at' => $session->ended_at]);
    }

    public function report(Request $request, LiveSession $session)
    {
        $this->authorize('view', $session);

        if ($session->status !== 'closed') {
            return response()->json(['message' => 'Il report è disponibile solo a sessione chiusa.'], 422);
        }

        $answers = LiveAnswer::where('session_id', $session->id)->get();
        $grouped = $answers->groupBy('emotion_tag');
        $distribution = $grouped->map(function ($group) {
            return [
                'count'           => $group->count(),
                'avg_intensity'   => round($group->avg('intensity'), 2),
            ];
        });

        return response()->json([
            'session' => [
                'id'               => $session->id,
                'title'            => $session->title,
                'started_at'       => $session->started_at,
                'ended_at'         => $session->ended_at,
                'duration_minutes' => $session->duration_minutes,
            ],
            'participant_count'   => $session->participants()->count(),
            'emotion_distribution'=> $distribution,
            'dominant_emotion'    => $session->dominantEmotion ? [
                'name'      => $session->dominantEmotion->name,
                'safe_copy' => $session->dominantEmotion->safe_copy,
            ] : null,
        ]);
    }
}
