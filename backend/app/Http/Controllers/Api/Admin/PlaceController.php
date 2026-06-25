<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Place;
use Illuminate\Http\Request;

class PlaceController extends Controller
{
    public function index()
    {
        return response()->json(Place::withTrashed()->paginate(20));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'         => 'required|string|max:255',
            'type'         => 'required|string|in:museum,church,archaeological,library,gallery,other',
            'description'  => 'nullable|string',
            'address'      => 'nullable|string',
            'access_rules' => 'nullable|string',
            'is_active'    => 'sometimes|boolean',
        ]);

        $place = Place::create($data);

        return response()->json($place, 201);
    }

    public function show(Place $place)
    {
        return response()->json($place->load(['rooms', 'works', 'paths']));
    }

    public function update(Request $request, Place $place)
    {
        $data = $request->validate([
            'name'         => 'sometimes|string|max:255',
            'type'         => 'sometimes|string',
            'description'  => 'nullable|string',
            'address'      => 'nullable|string',
            'access_rules' => 'nullable|string',
            'is_active'    => 'sometimes|boolean',
        ]);

        $place->update($data);

        return response()->json($place);
    }

    public function destroy(Place $place)
    {
        $place->delete();

        return response()->json(null, 204);
    }
}
