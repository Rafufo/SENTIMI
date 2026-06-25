<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PathStep;
use Illuminate\Http\Request;

class PathStepController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            PathStep::when($request->path_id, fn ($q) => $q->where('path_id', $request->path_id))
                ->with(['work', 'detail', 'sensoryTrigger.sensoryItem'])
                ->orderBy('order_index')
                ->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'path_id'     => 'required|exists:paths,id',
            'work_id'     => 'nullable|exists:works,id',
            'detail_id'   => 'nullable|exists:work_details,id',
            'order_index' => 'sometimes|integer|min:0',
            'instruction' => 'nullable|string',
            'question'    => 'nullable|string',
            'gesture'     => 'nullable|string',
        ]);

        return response()->json(PathStep::create($data), 201);
    }

    public function show(PathStep $pathStep)
    {
        return response()->json($pathStep->load(['work', 'detail', 'sensoryTrigger']));
    }

    public function update(Request $request, PathStep $pathStep)
    {
        $pathStep->update($request->only([
            'work_id', 'detail_id', 'order_index', 'instruction', 'question', 'gesture',
        ]));

        return response()->json($pathStep);
    }

    public function destroy(PathStep $pathStep)
    {
        $pathStep->delete();

        return response()->json(null, 204);
    }

    public function reorder(Request $request)
    {
        $request->validate([
            'steps'           => 'required|array',
            'steps.*.id'      => 'required|exists:path_steps,id',
            'steps.*.order_index' => 'required|integer|min:0',
        ]);

        foreach ($request->steps as $item) {
            PathStep::where('id', $item['id'])->update(['order_index' => $item['order_index']]);
        }

        return response()->json(['reordered' => true]);
    }
}
