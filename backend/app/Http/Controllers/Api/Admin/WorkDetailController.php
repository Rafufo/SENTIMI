<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\WorkDetail;
use Illuminate\Http\Request;

class WorkDetailController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            WorkDetail::when($request->work_id, fn ($q) => $q->where('work_id', $request->work_id))
                ->orderBy('sort_order')
                ->paginate(50)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'work_id'              => 'required|exists:works,id',
            'title'                => 'required|string|max:255',
            'description'          => 'required|string',
            'emotion_tags'         => 'nullable|array',
            'observation_prompt'   => 'nullable|string',
            'audio_transcription'  => 'nullable|string',
            'sort_order'           => 'sometimes|integer',
        ]);

        return response()->json(WorkDetail::create($data), 201);
    }

    public function show(WorkDetail $workDetail)
    {
        return response()->json($workDetail->load('work'));
    }

    public function update(Request $request, WorkDetail $workDetail)
    {
        $workDetail->update($request->only([
            'title', 'description', 'emotion_tags', 'observation_prompt',
            'audio_transcription', 'sort_order', 'is_validated',
        ]));

        return response()->json($workDetail);
    }

    public function destroy(WorkDetail $workDetail)
    {
        $workDetail->delete();

        return response()->json(null, 204);
    }
}
