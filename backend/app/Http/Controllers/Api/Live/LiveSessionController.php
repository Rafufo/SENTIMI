<?php

namespace App\Http\Controllers\Api\Live;

use App\Http\Controllers\Controller;
use App\Models\LiveSession;
use App\Models\Path;
use App\Models\Place;
use App\Models\SensoryTrigger;
use App\Models\User;
use App\Services\EmotionResolver;
use App\Services\PublishedNarrations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class LiveSessionController extends Controller
{
    public function __construct(private EmotionResolver $emotionResolver, private PublishedNarrations $narrations) {}

    public function options(Request $request)
    {
        $mode = $this->mode($request);
        $places = $this->placesFor($request->user())->orderBy('name')->get(['id', 'name']);

        return response()->json(['places' => $places->map(fn (Place $place) => [
            'id' => $place->id,
            'name' => $place->name,
            'paths' => $this->pathsFor($place->id, $mode)->with('steps')
                ->orderBy('duration_minutes')->orderBy('title')->get()->map(fn (Path $path) =>
                    $path->only('id', 'title', 'duration_minutes', 'target_direction', 'audience_type') + [
                        'steps_count' => $path->steps->count(),
                        'approved_steps' => $this->narrations->forSteps($path->steps, 'it')->count(),
                    ]),
        ])]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'place_id' => 'required|integer',
            'title' => 'required|string|max:255',
            'duration_minutes' => 'sometimes|integer|min:10|max:480',
            'path_id' => 'sometimes|nullable|integer',
        ]);
        $mode = $this->mode($request);
        $place = $this->placesFor($request->user())->findOrFail($data['place_id']);
        $paths = $this->pathsFor($place->id, $mode);
        if (!empty($data['path_id'])) {
            $paths->whereKey($data['path_id']);
        }
        if (isset($data['duration_minutes'])) {
            $paths->where('duration_minutes', '<=', $data['duration_minutes']);
        }
        $path = $paths->orderByDesc('duration_minutes')->orderBy('id')->with('steps')->get()
            ->first(fn (Path $candidate) => $this->narrations->forSteps($candidate->steps, 'it')->isNotEmpty());
        abort_unless($path, 422, 'Scegli un percorso della sede con almeno una tappa approvata dall’amministratore.');

        $attributes = [
            'place_id' => $place->id,
            'leader_id' => $request->user()->id,
            'leader_type' => $mode === 'guide' ? 'internal_guide' : 'group_leader',
            'title' => $data['title'],
            'status' => 'draft',
            'duration_minutes' => $data['duration_minutes'] ?? $path->duration_minutes,
            'path_id' => $path->id,
            'target_direction' => $path->target_direction,
            'itinerary' => $this->snapshot($path),
        ];

        for ($attempt = 0; $attempt < 3; $attempt++) {
            try {
                $session = LiveSession::create($attributes + ['access_code' => strtoupper(Str::random(8))]);
                return response()->json($this->staffData($session) + ['session_id' => $session->id], 201);
            } catch (UniqueConstraintViolationException $exception) {
                if ($attempt === 2) {
                    throw $exception;
                }
            }
        }
    }

    public function staff(LiveSession $session)
    {
        $this->authorize('view', $session);
        return response()->json($this->staffData($session));
    }

    public function show(Request $request, string $code)
    {
        $session = $this->byCode($code);
        $data = $this->publicData($session);
        if ($token = $request->header('X-Participant-Token')) {
            $session->participants()->where('anonymous_token', $token)->firstOrFail();
            [$itinerary, $index] = $this->visibleItinerary($session);
            $step = $itinerary['steps'][$index] ?? null;
            $data['current_step'] = $session->isActive() && $step ? [
                'work' => $step['work'],
                'question' => $step['question'],
                'narration' => $step['narration'],
            ] : null;
            $data['current_step_index'] = $index;
            $data['step_count'] = count($itinerary['steps'] ?? []);
        }

        return response()->json($data)->header('Cache-Control', 'private, no-store');
    }

    public function join(string $code)
    {
        $session = $this->byCode($code);

        $participant = DB::transaction(function () use ($session) {
            $session = LiveSession::lockForUpdate()->findOrFail($session->id);
            abort_if($session->status === 'closed', 422, 'La visita è conclusa.');
            return $session->participants()->create(['anonymous_token' => Str::random(40)]);
        });

        return response()->json([
            'participant_token' => $participant->anonymous_token,
            'session_id' => $session->id,
            'session_title' => $session->title,
        ], 201);
    }

    public function storeAnswers(Request $request, string $code)
    {
        $data = $request->validate([
            'participant_token' => 'required|string|size:40',
            'answers' => 'required|array|min:1|max:12',
            'answers.*.question_id' => 'required|integer|min:1|max:30|distinct',
            'answers.*.emotion_tag' => ['required', 'string', 'max:80', Rule::exists('emotions', 'name')],
            'answers.*.intensity' => 'required|integer|between:1,5',
            'answers.*.answer_value' => 'sometimes|string|max:255',
        ]);

        $session = $this->byCode($code);
        DB::transaction(function () use ($session, $data) {
            $session = LiveSession::lockForUpdate()->findOrFail($session->id);
            abort_if($session->status === 'closed', 422, 'La visita è conclusa.');
            $participant = $session->participants()->where('anonymous_token', $data['participant_token'])->firstOrFail();
            foreach ($data['answers'] as $answer) {
                $session->answers()->updateOrCreate([
                    'participant_id' => $participant->id,
                    'question_id' => $answer['question_id'],
                ], [
                    'answer_value' => $answer['answer_value'] ?? $answer['emotion_tag'],
                    'emotion_tag' => $answer['emotion_tag'],
                    'intensity' => $answer['intensity'],
                ]);
            }
        });

        return response()->json(['message' => 'Risposte registrate.']);
    }

    public function aggregate(LiveSession $session)
    {
        $this->authorize('view', $session);
        $answers = $session->answers()->get();
        $averages = $answers->groupBy('emotion_tag')
            ->map(fn ($group) => round($group->avg('intensity'), 2))->sortDesc();
        $emotion = $this->emotionResolver->resolveFromAnswers($answers);

        return response()->json([
            'participant_count' => $session->participants()->count(),
            'aggregate' => $averages->isEmpty() ? null : $averages,
            'dominant_emotion' => $emotion?->only('id', 'name', 'safe_copy', 'color'),
        ]);
    }

    public function start(LiveSession $session)
    {
        return $this->updateSession($session, function (LiveSession $session) {
            abort_if($session->status === 'closed', 409, 'La visita è già conclusa.');
            if ($session->isActive()) {
                return;
            }

            $mode = $session->leader_type === 'internal_guide' ? 'guide' : 'group';
            $path = $this->pathsFor($session->place_id, $mode)
                ->whereKey($session->path_id)
                ->where('duration_minutes', '<=', $session->duration_minutes)
                ->first();
            abort_unless($path && $this->narrations->forSteps($path->steps, 'it')->isNotEmpty(), 422,
                'Il percorso non ha tappe approvate.');
            $session->update([
                'status' => 'active',
                'started_at' => now(),
                'itinerary' => $this->snapshot($path),
                'dominant_emotion_id' => $this->emotionResolver->resolveFromAnswers($session->answers()->get())?->id,
            ]);
        });
    }

    public function nextStep(Request $request, LiveSession $session)
    {
        $data = $request->validate(['expected_step_index' => 'sometimes|required|integer|min:0']);

        return $this->updateSession($session, function (LiveSession $session) use ($data) {
            abort_unless($session->isActive(), 409, 'La visita non è attiva.');
            [$itinerary, $index] = $this->visibleItinerary($session);
            $current = $itinerary['steps'][$index]['cursor'] ?? $session->current_step_index;
            if (($data['expected_step_index'] ?? $current) !== $current) {
                return;
            }
            $next = $itinerary['steps'][$index + 1]['cursor'] ?? null;
            abort_if($next === null, 422, 'Hai raggiunto l’ultima tappa disponibile.');
            $session->update(['current_step_index' => $next]);
        });
    }

    public function close(LiveSession $session)
    {
        return $this->updateSession($session, function (LiveSession $session) {
            if ($session->status !== 'closed') {
                $session->update([
                    'status' => 'closed',
                    'ended_at' => now(),
                    'dominant_emotion_id' => $this->emotionResolver->resolveFromAnswers($session->answers()->get())?->id,
                ]);
            }
        });
    }

    public function activateTrigger(LiveSession $session, SensoryTrigger $trigger)
    {
        $this->authorize('update', $session);
        [$itinerary, $index] = $this->visibleItinerary($session);
        abort_unless($session->isActive()
            && ($itinerary['steps'][$index]['sensory_trigger_id'] ?? null) === $trigger->id, 404);
        $item = $trigger->sensoryItem;
        abort_unless($item && $item->is_active && $item->place_id === $session->place_id, 404);

        return response()->json([
            'triggered' => true,
            'instruction_for_guide' => $trigger->instruction_for_guide,
            'item' => $item->only('name', 'type', 'safety_notes'),
        ]);
    }

    public function report(LiveSession $session)
    {
        $this->authorize('view', $session);
        abort_unless($session->status === 'closed', 422, 'Il report è disponibile solo a visita conclusa.');

        return response()->json([
            'session' => $session->only('id', 'title', 'started_at', 'ended_at', 'duration_minutes'),
            'participant_count' => $session->participants()->count(),
            'emotion_distribution' => $session->answers()->get()->groupBy('emotion_tag')->map(fn ($group) => [
                'count' => $group->count(),
                'avg_intensity' => round($group->avg('intensity'), 2),
            ]),
            'dominant_emotion' => $session->dominantEmotion?->only('name', 'safe_copy'),
        ]);
    }

    private function mode(Request $request): string
    {
        $requested = $request->validate(['mode' => 'sometimes|required|in:group,guide'])['mode'] ?? null;
        $user = $request->user();
        $mode = $requested ?? ($user->hasRole('internal_guide') ? 'guide' : 'group');
        abort_unless($user->hasRole('admin') || $user->hasRole($mode === 'guide' ? 'internal_guide' : 'group_leader'), 403);
        return $mode;
    }

    private function placesFor(User $user): Builder
    {
        return Place::where('is_active', true)
            ->when(!$user->hasRole('admin') && $user->place_id !== null,
                fn (Builder $query) => $query->whereKey($user->place_id));
    }

    private function pathsFor(int $placeId, string $mode): Builder
    {
        return Path::availableAt($placeId)->where(function (Builder $query) use ($mode) {
            $query->where('visit_mode', $mode)->orWhere(fn (Builder $legacy) => $legacy
                ->whereNull('visit_mode')->where('is_template', true));
        })->when($mode === 'group', fn (Builder $query) => $query->where('is_template', true));
    }

    private function byCode(string $code): LiveSession
    {
        abort_unless(preg_match('/^[a-z0-9]{6,8}$/iD', $code), 404);
        return LiveSession::where('access_code', strtoupper($code))->firstOrFail();
    }

    private function updateSession(LiveSession $session, callable $update)
    {
        return DB::transaction(function () use ($session, $update) {
            $session = LiveSession::lockForUpdate()->findOrFail($session->id);
            $this->authorize('update', $session);
            $update($session);
            return response()->json($this->staffData($session));
        });
    }

    private function publicData(LiveSession $session): array
    {
        return $session->only('id', 'title', 'status', 'duration_minutes', 'started_at') + [
            'place' => $session->place->only('id', 'name'),
            'participant_count' => $session->participants()->count(),
        ];
    }

    private function staffData(LiveSession $session): array
    {
        [$itinerary, $index] = $this->visibleItinerary($session);
        return $this->publicData($session) + [
            'access_code' => $session->access_code,
            'current_step_index' => $index,
            'current_step_cursor' => $itinerary['steps'][$index]['cursor'] ?? 0,
            'leader_type' => $session->leader_type,
            'path' => $itinerary,
        ];
    }

    private function visibleItinerary(LiveSession $session): array
    {
        $itinerary = $session->itinerary;
        if (!$itinerary) {
            return [null, 0];
        }
        $published = $this->narrations->forSteps($itinerary['steps'], 'it');
        $visible = collect($itinerary['steps'])->map(function (array $step, int $cursor) use ($published) {
            $narration = $published->get($step['id']);
            return $narration ? $step + ['cursor' => $cursor, 'narration' => $narration->toNarrationArray()] : null;
        })->filter()->values();
        $index = $visible->search(fn (array $step) => $step['cursor'] >= $session->current_step_index);
        $itinerary['steps'] = $visible->all();
        return [$itinerary, $index === false ? $visible->count() : $index];
    }

    private function snapshot(Path $path): array
    {
        $path->load('steps.work.room');
        return $path->only('id', 'place_id', 'title', 'duration_minutes', 'target_direction') + [
            'steps' => $path->steps->map(fn ($step) => $step->only(
                'id', 'order_index', 'emotion_name', 'instruction', 'question', 'gesture', 'sensory_trigger_id'
            ) + [
                'work' => $step->work ? $step->work->only('id', 'title', 'author', 'period', 'image_path') + [
                    'room_name' => $step->work->room?->name,
                ] : null,
            ])->values()->all(),
        ];
    }
}
