<?php

namespace App\Http\Controllers\Api\Ai;

use App\Http\Controllers\Controller;
use App\Models\LiveSession;
use App\Models\WorkNarration;
use App\Services\OllamaProvider;
use Illuminate\Http\Request;

class NarrationController extends Controller
{
    public function __construct(private OllamaProvider $ai) {}

    public function generateNarration(Request $request)
    {
        $data = $request->validate([
            'work_id' => 'required|integer',
            'emotion' => 'nullable|string|max:80',
            'language' => 'sometimes|in:it,en,fr,de,es',
        ]);
        $narration = WorkNarration::published()
            ->where('work_id', $data['work_id'])
            ->where('language', $data['language'] ?? 'it')
            ->where('emotion_name', $data['emotion'] ?? 'apertura')
            ->whereHas('work', fn ($query) => $query->where('is_active', true)->where('is_validated', true))
            ->firstOrFail();

        return response()->json([
            'output' => null, 'parsed' => $narration->toNarrationArray(),
            'is_fallback' => false, 'source' => 'prebuilt',
        ])->header('Cache-Control', 'private, no-store');
    }

    public function generateLiveSummary(Request $request)
    {
        $data = $request->validate(['session_id' => 'required|integer']);
        $session = LiveSession::findOrFail($data['session_id']);
        $this->authorize('view', $session);
        abort_unless($session->status === 'closed', 422, 'La visita è ancora aperta.');
        return response()->json([
            'parsed' => [
                'title' => 'Visita conclusa',
                'intro' => $session->title,
                'audio_text' => '',
            ],
        ]);
    }

    public function generateFinalCard(Request $request)
    {
        $data = $request->validate([
            'final_word' => 'required|string|max:100',
            'place_name' => 'required|string|max:255',
            'language' => 'sometimes|in:it,en,fr,de,es',
        ]);
        $templates = [
            'it' => ['La tua cartolina', 'Una parola da portare con te: %s.'],
            'en' => ['Your postcard', 'One word to take with you: %s.'],
            'fr' => ['Ta carte', 'Un mot à emporter avec toi : %s.'],
            'de' => ['Deine Postkarte', 'Ein Wort zum Mitnehmen: %s.'],
            'es' => ['Tu postal', 'Una palabra para llevar contigo: %s.'],
        ];
        [$title, $intro] = $templates[$data['language'] ?? 'it'];
        return response()->json([
            'parsed' => ['title' => $title, 'intro' => sprintf($intro, $data['final_word']), 'audio_text' => ''],
            'is_fallback' => false,
        ]);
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
