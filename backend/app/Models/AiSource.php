<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AiSource extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'place_id', 'source_type', 'title', 'content',
        'metadata_json', 'approved', 'approved_by', 'approved_at',
    ];

    protected $casts = [
        'metadata_json' => 'array',
        'approved'      => 'boolean',
        'approved_at'   => 'datetime',
    ];

    public function place()
    {
        return $this->belongsTo(Place::class);
    }

    public function approvedBy()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
