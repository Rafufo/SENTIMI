<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SensoryItem;
use Illuminate\Http\Request;

class SensoryItemController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            SensoryItem::when($request->place_id, fn ($q) => $q->where('place_id', $request->place_id))
                ->paginate(50)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'place_id'     => 'required|exists:places,id',
            'type'         => 'required|string|in:tea,scent,audio,visual,participatory,device',
            'name'         => 'required|string|max:255',
            'description'  => 'nullable|string',
            'emotion_tags' => 'nullable|array',
            'intensity'    => 'sometimes|integer|between:1,5',
            'safety_notes' => 'nullable|string',
            'is_active'    => 'sometimes|boolean',
        ]);

        return response()->json(SensoryItem::create($data), 201);
    }

    public function show(SensoryItem $sensoryItem)
    {
        return response()->json($sensoryItem);
    }

    public function update(Request $request, SensoryItem $sensoryItem)
    {
        $sensoryItem->update($request->only([
            'type', 'name', 'description', 'emotion_tags', 'intensity', 'safety_notes', 'is_active',
        ]));

        return response()->json($sensoryItem);
    }

    public function destroy(SensoryItem $sensoryItem)
    {
        $sensoryItem->delete();

        return response()->json(null, 204);
    }
}
