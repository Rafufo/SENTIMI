<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'name', 'description',
        'map_x', 'map_y', 'floor', 'sort_order', 'image_path', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function works()
    {
        return $this->hasMany(Work::class);
    }
}
