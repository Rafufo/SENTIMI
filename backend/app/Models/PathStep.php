<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PathStep extends Model
{
    use HasFactory;

    protected $fillable = [
        'path_id', 'work_id', 'detail_id', 'order_index', 'emotion_name',
        'instruction', 'question', 'gesture', 'sensory_trigger_id',
    ];

    public function path()
    {
        return $this->belongsTo(Path::class);
    }

    public function work()
    {
        return $this->belongsTo(Work::class);
    }

    public function detail()
    {
        return $this->belongsTo(WorkDetail::class, 'detail_id');
    }

    public function sensoryTrigger()
    {
        return $this->belongsTo(SensoryTrigger::class, 'sensory_trigger_id');
    }
}
