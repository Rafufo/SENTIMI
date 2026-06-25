<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Device;
use Illuminate\Http\Request;

class DeviceController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Device::when($request->place_id, fn ($q) => $q->where('place_id', $request->place_id))
                ->paginate(50)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'place_id'         => 'required|exists:places,id',
            'type'             => 'required|string|in:bluetooth_speaker,diffuser,display,other',
            'name'             => 'required|string|max:255',
            'connection_notes' => 'nullable|string',
            'is_active'        => 'sometimes|boolean',
        ]);

        return response()->json(Device::create($data), 201);
    }

    public function show(Device $device)
    {
        return response()->json($device);
    }

    public function update(Request $request, Device $device)
    {
        $device->update($request->only(['type', 'name', 'connection_notes', 'is_active']));

        return response()->json($device);
    }

    public function destroy(Device $device)
    {
        $device->delete();

        return response()->json(null, 204);
    }
}
