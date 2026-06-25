<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Place extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name', 'type', 'description', 'address',
        'access_rules', 'cover_image', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function rooms()
    {
        return $this->hasMany(Room::class);
    }

    public function works()
    {
        return $this->hasMany(Work::class);
    }

    public function paths()
    {
        return $this->hasMany(Path::class);
    }

    public function sensoryItems()
    {
        return $this->hasMany(SensoryItem::class);
    }

    public function devices()
    {
        return $this->hasMany(Device::class);
    }

    public function aiSources()
    {
        return $this->hasMany(AiSource::class);
    }

    public function liveSessions()
    {
        return $this->hasMany(LiveSession::class);
    }
}
