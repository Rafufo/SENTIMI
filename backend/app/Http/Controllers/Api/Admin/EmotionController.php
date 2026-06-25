<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Emotion;
use Illuminate\Http\Request;

class EmotionController extends Controller
{
    public function index()
    {
        return response()->json(Emotion::orderBy('sort_order')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:100',
            'axis'        => 'nullable|string',
            'color'       => 'nullable|string|max:7',
            'description' => 'nullable|string',
            'safe_copy'   => 'nullable|string',
            'sort_order'  => 'sometimes|integer',
        ]);

        return response()->json(Emotion::create($data), 201);
    }

    public function show(Emotion $emotion)
    {
        return response()->json($emotion);
    }

    public function update(Request $request, Emotion $emotion)
    {
        $emotion->update($request->only(['name', 'axis', 'color', 'description', 'safe_copy', 'sort_order']));

        return response()->json($emotion);
    }

    public function destroy(Emotion $emotion)
    {
        $emotion->delete();

        return response()->json(null, 204);
    }
}
