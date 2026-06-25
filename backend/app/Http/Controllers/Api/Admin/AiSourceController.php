<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AiSource;
use Illuminate\Http\Request;

class AiSourceController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            AiSource::query()
                ->when($request->place_id, fn ($q) => $q->where('place_id', $request->place_id))
                ->when($request->approved !== null && $request->approved !== '', fn ($q) => $q->where('approved', (bool)(int)$request->approved))
                ->with(['place:id,name'])
                ->paginate(20)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'place_id'    => 'required|exists:places,id',
            'source_type' => 'required|string',
            'title'       => 'required|string|max:255',
            'content'     => 'required|string',
            'metadata_json' => 'nullable|array',
        ]);

        return response()->json(AiSource::create($data), 201);
    }

    public function show(AiSource $aiSource)
    {
        return response()->json($aiSource);
    }

    public function update(Request $request, AiSource $aiSource)
    {
        $aiSource->update($request->only(['source_type', 'title', 'content', 'metadata_json']));

        return response()->json($aiSource);
    }

    public function destroy(AiSource $aiSource)
    {
        $aiSource->delete();

        return response()->json(null, 204);
    }

    public function approve(AiSource $aiSource)
    {
        $aiSource->update([
            'approved'    => true,
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);

        return response()->json(['approved' => true]);
    }
}
