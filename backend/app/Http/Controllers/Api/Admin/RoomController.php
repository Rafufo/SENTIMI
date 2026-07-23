<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Room::when($request->place_id, fn ($q) => $q->where('place_id', $request->place_id))
                ->paginate(50)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'place_id'    => 'required|exists:places,id',
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'map_x'       => 'nullable|numeric',
            'map_y'       => 'nullable|numeric',
            'floor'       => 'nullable|string|max:50',
            'sort_order'  => 'sometimes|integer',
        ]);

        return response()->json(Room::create($data), 201);
    }

    public function show(Room $room)
    {
        return response()->json($room->load('works'));
    }

    public function update(Request $request, Room $room)
    {
        $room->update($request->only(['name', 'description', 'map_x', 'map_y', 'floor', 'sort_order', 'is_active']));

        return response()->json($room);
    }

    public function destroy(Room $room)
    {
        $room->delete();

        return response()->json(null, 204);
    }
}
