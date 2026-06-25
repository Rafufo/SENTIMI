<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Path extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'title', 'start_emotion_id', 'target_direction',
        'duration_minutes', 'audience_type', 'is_template', 'is_validated', 'is_active',
    ];

    protected $casts = [
        'is_template'  => 'boolean',
        'is_validated' => 'boolean',
        'is_active'    => 'boolean',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function startEmotion()
    {
        return $this->belongsTo(Emotion::class, 'start_emotion_id');
    }

    public function steps()
    {
        return $this->hasMany(PathStep::class)->orderBy('order_index');
    }
}
