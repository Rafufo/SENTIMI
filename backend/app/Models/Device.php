<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Device extends Model
{
    use HasFactory;

    protected $fillable = [
        'place_id', 'type', 'name', 'connection_notes', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }
}
