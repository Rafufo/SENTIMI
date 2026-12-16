<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Path;
use App\Models\Work;
use App\Models\WorkDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PathController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Path::when($request->place_id, fn ($q) => $q->where('place_id', $request->place_id))
                ->with(['startEmotion', 'steps'])
                ->paginate(20)
        );
    }

    public function store(Request $request)
    {
        $data = $this->validatePath($request, true);
        $path = DB::transaction(function () use ($data) {
            $steps = $data['steps'] ?? null;
            unset($data['steps']);
            $path = Path::create($data);
            if ($steps !== null) {
                $this->saveSteps($path, $steps);
            }
            return $path;
        });
        return response()->json($path, 201);
    }

    public function show(Path $path)
    {
        return response()->json($path->load(['startEmotion', 'steps.work', 'steps.detail', 'steps.sensoryTrigger.sensoryItem']));
    }

    public function update(Request $request, Path $path)
    {
        $data = $this->validatePath($request, false);
        $path = DB::transaction(function () use ($data, $path) {
            $path = Path::lockForUpdate()->findOrFail($path->id);
            $steps = $data['steps'] ?? null;
            unset($data['steps']);
            $path->update($data);
            if ($steps !== null) {
                $this->saveSteps($path, $steps);
            }
            return $path;
        });
        return response()->json($path);
    }

    public function destroy(Path $path)
    {
        $path->delete();
        return response()->json(null, 204);
    }

    private function validatePath(Request $request, bool $creating): array
    {
        $rules = [
            'title' => ($creating ? 'required' : 'sometimes|required') . '|string|max:255',
            'start_emotion_id' => 'nullable|exists:emotions,id',
            'target_direction' => 'nullable|string|max:255',
            'duration_minutes' => 'sometimes|integer|min:10|max:480',
            'audience_type' => 'sometimes|in:general,school,family,corporate',
            'visit_mode' => 'nullable|in:solo,group,guide',
            'is_template' => 'sometimes|boolean',
            'is_validated' => 'sometimes|boolean',
            'is_active' => 'sometimes|boolean',
            'steps' => 'sometimes|array|max:100',
            'steps.*.id' => 'sometimes|integer|distinct',
            'steps.*.work_id' => 'nullable|integer',
            'steps.*.detail_id' => 'nullable|integer',
            'steps.*.emotion_name' => 'nullable|string|exists:emotions,name',
            'steps.*.instruction' => 'nullable|string|max:2000',
            'steps.*.question' => 'nullable|string|max:2000',
            'steps.*.gesture' => 'nullable|string|max:2000',
        ];
        if ($creating) {
            $rules['place_id'] = 'required|exists:places,id';
        }
        $data = $request->validate($rules);
        if (($data['visit_mode'] ?? null) === 'group') {
            $data['is_template'] = true;
        }
        return $data;
    }

    private function saveSteps(Path $path, array $steps): void
    {
        $existing = $path->steps()->get()->keyBy('id');
        $workIds = Work::where('place_id', $path->place_id)->pluck('id')->flip();
        $detailWorks = WorkDetail::whereIn('work_id', $workIds->keys())->pluck('work_id', 'id');
        $keep = [];

        foreach ($steps as $index => $step) {
            $id = $step['id'] ?? null;
            $workId = $step['work_id'] ?? null;
            $detailId = $step['detail_id'] ?? null;
            if (($id && !$existing->has($id))
                || ($workId && !$workIds->has($workId))
                || ($detailId && (int) $detailWorks->get($detailId) !== (int) $workId)
                || ($detailId && !$workId)) {
                throw ValidationException::withMessages([
                    "steps.{$index}.work_id" => 'La tappa e i contenuti devono appartenere al percorso e alla sua sede.',
                ]);
            }
            unset($step['id']);
            $step['order_index'] = $index;
            if ($id) {
                $existing[$id]->update($step);
                $keep[] = $id;
            } else {
                $keep[] = $path->steps()->create($step)->id;
            }
        }
        $path->steps()->whereNotIn('id', $keep)->delete();
    }
}
