<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Place;

class PlaceController extends Controller
{
    public function show(Place $place)
    {
        if (! $place->is_active) {
            return response()->json(['message' => 'Luogo non disponibile.'], 404);
        }

        return response()->json([
            'id'          => $place->id,
            'name'        => $place->name,
            'type'        => $place->type,
            'description' => $place->description,
            'address'     => $place->address,
            'access_rules'=> $place->access_rules,
            'cover_image' => $place->cover_image
                ? (str_starts_with($place->cover_image, 'http')
                    ? $place->cover_image
                    : url('/storage/' . $place->cover_image))
                : null,
        ]);
    }
}
