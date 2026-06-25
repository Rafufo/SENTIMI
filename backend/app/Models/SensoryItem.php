<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SensoryItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'type', 'name', 'description',
        'emotion_tags', 'intensity', 'safety_notes', 'file_path', 'is_active',
    ];

    protected $casts = [
        'emotion_tags' => 'array',
        'is_active'    => 'boolean',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }
}
