<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AiLog;
use Illuminate\Http\Request;

class AiLogController extends Controller
{
    public function index(Request $request)
    {
        $logs = AiLog::query()
            ->when($request->session_type, fn ($q) => $q->where('session_type', $request->session_type))
            ->when($request->approved !== null, fn ($q) => $q->where('approved', (bool) $request->approved))
            ->when($request->flagged, fn ($q) => $q->where('has_clinical_content', true))
            ->orderByDesc('created_at')
            ->paginate(25);

        return response()->json($logs);
    }

    public function show(AiLog $aiLog)
    {
        return response()->json($aiLog);
    }

    public function approve(AiLog $aiLog)
    {
        $aiLog->update(['approved' => true]);

        return response()->json(['approved' => true]);
    }

    public function reject(AiLog $aiLog)
    {
        $aiLog->update(['approved' => false, 'has_clinical_content' => true]);

        return response()->json(['approved' => false]);
    }

    public function stats()
    {
        return response()->json([
            'total'           => AiLog::count(),
            'approved'        => AiLog::where('approved', true)->count(),
            'pending'         => AiLog::where('approved', false)->count(),
            'flagged'         => AiLog::where('has_clinical_content', true)->count(),
            'by_session_type' => AiLog::selectRaw('session_type, count(*) as count')
                ->groupBy('session_type')
                ->pluck('count', 'session_type'),
        ]);
    }

    public function destroy(AiLog $aiLog)
    {
        $aiLog->delete();

        return response()->json(null, 204);
    }
}
