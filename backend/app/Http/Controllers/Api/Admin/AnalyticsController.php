<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Emotion;
use App\Models\LiveSession;
use App\Models\SoloSession;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function finalWords()
    {
        $words = SoloSession::whereNotNull('final_word')
            ->where('final_word', '!=', '')
            ->select('final_word', DB::raw('count(*) as count'))
            ->groupBy('final_word')
            ->orderByDesc('count')
            ->limit(50)
            ->get()
            ->map(fn($row) => [
                'word'  => $row->final_word,
                'count' => $row->count,
            ]);

        return response()->json(['data' => $words]);
    }

    public function emotionDistribution()
    {
        $emotions = SoloSession::whereNotNull('dominant_emotion_id')
            ->with('dominantEmotion:id,name,color')
            ->select('dominant_emotion_id', DB::raw('count(*) as count'))
            ->groupBy('dominant_emotion_id')
            ->orderByDesc('count')
            ->get()
            ->map(fn($row) => [
                'emotion' => $row->dominantEmotion?->name,
                'color'   => $row->dominantEmotion?->color ?? '#888888',
                'count'   => $row->count,
            ])
            ->filter(fn($r) => $r['emotion'] !== null)
            ->values();

        return response()->json(['data' => $emotions]);
    }

    public function sessionTrend()
    {
        $solo = SoloSession::select(
                DB::raw("DATE(created_at) as date"),
                DB::raw('count(*) as count')
            )
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $live = LiveSession::select(
                DB::raw("DATE(created_at) as date"),
                DB::raw('count(*) as count')
            )
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json([
            'solo' => $solo,
            'live' => $live,
        ]);
    }
}
