<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AiLog;
use App\Models\LiveSession;
use App\Models\Place;
use App\Models\SoloSession;
use App\Models\Work;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'places' => [
                'total'  => Place::count(),
                'active' => Place::where('is_active', true)->count(),
            ],
            'works' => [
                'total'     => Work::count(),
                'validated' => Work::where('is_validated', true)->count(),
            ],
            'sessions' => [
                'solo_today'  => SoloSession::whereDate('created_at', today())->count(),
                'solo_total'  => SoloSession::count(),
                'live_active' => LiveSession::where('status', 'active')->count(),
                'live_total'  => LiveSession::count(),
            ],
            'ai' => [
                'logs_total'   => AiLog::count(),
                'logs_pending' => AiLog::where('approved', false)->where('has_clinical_content', false)->count(),
                'logs_flagged' => AiLog::where('has_clinical_content', true)->count(),
            ],
        ]);
    }
}
