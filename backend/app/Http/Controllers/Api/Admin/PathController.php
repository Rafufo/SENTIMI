<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Path;
use Illuminate\Http\Request;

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
        $data = $request->validate([
            'place_id'          => 'required|exists:places,id',
            'title'             => 'required|string|max:255',
            'start_emotion_id'  => 'nullable|exists:emotions,id',
            'target_direction'  => 'nullable|string',
            'duration_minutes'  => 'sometimes|integer|min:10',
            'audience_type'     => 'sometimes|string',
            'is_template'       => 'sometimes|boolean',
            'is_active'         => 'sometimes|boolean',
        ]);

        return response()->json(Path::create($data), 201);
    }

    public function show(Path $path)
    {
        return response()->json($path->load(['startEmotion', 'steps.work', 'steps.detail', 'steps.sensoryTrigger.sensoryItem']));
    }

    public function update(Request $request, Path $path)
    {
        $path->update($request->only([
            'title', 'start_emotion_id', 'target_direction',
            'duration_minutes', 'audience_type', 'is_template', 'is_validated', 'is_active',
        ]));

        return response()->json($path);
    }

    public function destroy(Path $path)
    {
        $path->delete();

        return response()->json(null, 204);
    }
}
