<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SensoryTrigger extends Model
{
    use HasFactory;

    protected $fillable = [
        'path_step_id', 'sensory_item_id', 'trigger_mode',
        'instruction_for_guide', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function sensoryItem()
    {
        return $this->belongsTo(SensoryItem::class);
    }
}
