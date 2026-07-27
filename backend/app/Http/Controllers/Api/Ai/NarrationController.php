<?php

namespace App\Http\Controllers\Api\Ai;

use App\Http\Controllers\Controller;
use App\Models\Work;
use App\Models\WorkNarration;
use App\Services\OllamaProvider;
use Illuminate\Http\Request;

class NarrationController extends Controller
{
    public function __construct(private OllamaProvider $ai) {}

    public function generateNarration(Request $request)
    {
        $request->validate([
            'work_id'      => 'required|exists:works,id',
            'emotion'      => 'nullable|string',
            'language'     => 'sometimes|string|max:5',
            'session_id'   => 'nullable|integer',
            'session_type' => 'nullable|in:solo,live',
        ]);

        $work = Work::with(['details', 'room'])->findOrFail($request->work_id);

        // Cerca narrazione pre-generata e approvata per questa emozione
        $language = $request->language ?? 'it';
        $emotion = $request->emotion;
        if ($emotion) {
            $prebuilt = WorkNarration::where('work_id', $work->id)
                ->where('emotion_name', $emotion)
                ->where('language', $language)
                ->where('is_approved', true)
                ->first();

            if ($prebuilt) {
                return response()->json([
                    'output'      => null,
                    'parsed'      => $prebuilt->toNarrationArray(),
                    'is_fallback' => false,
                    'source'      => 'prebuilt',
                ]);
            }
        }

        // Fallback: generazione live con Ollama
        $context = [
            'work'     => $work->toArray(),
            'emotion'  => $emotion,
            'language' => $request->language ?? 'it',
        ];

        $result = $this->ai->generateNarration($context, $request->session_id, $request->session_type ?? 'solo');

        return response()->json($result);
    }

    public function generateLiveSummary(Request $request)
    {
        $request->validate([
            'session_id'       => 'required|exists:live_sessions,id',
            'dominant_emotion' => 'required|string',
            'participant_count'=> 'required|integer',
        ]);

        $context = [
            'dominant_emotion'  => $request->dominant_emotion,
            'participant_count' => $request->participant_count,
        ];

        $result = $this->ai->generateLiveSummary($context, $request->session_id);

        return response()->json($result);
    }

    public function generateFinalCard(Request $request)
    {
        $request->validate([
            'final_word'  => 'required|string|max:100',
            'emotion'     => 'nullable|string',
            'place_name'  => 'required|string',
            'language'    => 'sometimes|string|max:5',
        ]);

        $result = $this->ai->generateFinalCard($request->all());

        return response()->json($result);
    }

    public function testPrompt(Request $request)
    {
        $request->validate([
            'prompt'  => 'required|string',
            'context' => 'sometimes|array',
        ]);

        $result = $this->ai->testPrompt($request->prompt);

        return response()->json($result);
    }
}
