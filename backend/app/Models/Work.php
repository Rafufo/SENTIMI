<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Work extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'place_id', 'room_id', 'title', 'author', 'period',
        'description', 'image_path', 'visibility_notes',
        'is_validated', 'is_active',
    ];

    protected $casts = [
        'is_validated' => 'boolean',
        'is_active'    => 'boolean',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function room()
    {
        return $this->belongsTo(Room::class);
    }

    public function details()
    {
        return $this->hasMany(WorkDetail::class);
    }
}
