<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AiLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'session_id', 'session_type', 'prompt_hash',
        'retrieved_sources_json', 'output', 'approved', 'has_clinical_content',
    ];

    protected $casts = [
        'retrieved_sources_json' => 'array',
        'approved'               => 'boolean',
        'has_clinical_content'   => 'boolean',
    ];
}
