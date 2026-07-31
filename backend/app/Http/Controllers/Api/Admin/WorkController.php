<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateWorkNarrationsJob;
use App\Jobs\SynthesizeNarrationAudioJob;
use App\Models\Work;
use App\Models\WorkNarration;
use App\Services\PiperTTSService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class WorkController extends Controller
{
    public function index(Request $request)
    {
        $works = Work::query()
            ->when($request->place_id, fn ($q) => $q->where('place_id', $request->place_id))
            ->when($request->validated !== null && $request->validated !== '', fn ($q) => $q->where('is_validated', (bool)(int)$request->validated))
            ->when($request->active !== null && $request->active !== '',   fn ($q) => $q->where('is_active', (bool)(int)$request->active))
            ->with(['room', 'place:id,name'])
            ->paginate(20);

        return response()->json($works);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'place_id'          => 'required|exists:places,id',
            'room_id'           => 'nullable|exists:rooms,id',
            'title'             => 'required|string|max:255',
            'author'            => 'nullable|string',
            'period'            => 'nullable|string',
            'description'       => 'nullable|string',
            'visibility_notes'  => 'nullable|string',
            'is_active'         => 'sometimes|boolean',
            'is_validated'      => 'sometimes|boolean',
        ]);

        return response()->json(Work::create($data), 201);
    }

    public function show(Work $work)
    {
        return response()->json($work->load(['room', 'details']));
    }

    public function update(Request $request, Work $work)
    {
        $data = $request->validate([
            'room_id'           => 'nullable|exists:rooms,id',
            'title'             => 'sometimes|string|max:255',
            'author'            => 'nullable|string',
            'period'            => 'nullable|string',
            'description'       => 'nullable|string',
            'visibility_notes'  => 'nullable|string',
            'is_active'         => 'sometimes|boolean',
            'is_validated'      => 'sometimes|boolean',
        ]);

        $work->update($data);

        return response()->json($work);
    }

    public function destroy(Work $work)
    {
        $work->delete();

        return response()->json(null, 204);
    }

    public function approve(Work $work)
    {
        $work->update(['is_validated' => true]);

        return response()->json(['validated' => true]);
    }

    public function generateNarrations(Request $request, Work $work)
    {
        $overwrite    = (bool) $request->input('overwrite', false);
        $temperature  = $request->has('temperature')
            ? (float) $request->input('temperature')
            : null;

        GenerateWorkNarrationsJob::dispatch($work->id, $overwrite, $temperature);

        // Stato attuale delle narrazioni già generate
        $existing = WorkNarration::where('work_id', $work->id)
            ->get(['emotion_name', 'is_approved', 'generated_at']);

        return response()->json([
            'message'  => 'Generazione avviata',
            'work_id'  => $work->id,
            'existing' => $existing,
        ]);
    }

    public function narrationStatus(Work $work)
    {
        $narrations = WorkNarration::where('work_id', $work->id)
            ->orderBy('emotion_name')
            ->get(['id', 'emotion_name', 'is_approved', 'generated_at', 'title',
                   'intro', 'observation_detail', 'guide_question', 'gesture',
                   'audio_text', 'safety_note', 'model_used', 'audio_path']);

        return response()->json([
            'work_id'    => $work->id,
            'narrations' => $narrations->map(function (WorkNarration $n) {
                $arr = $n->toArray();
                // URL pubblico dell'audio, cosi' l'admin lo puo' ascoltare/verificare.
                $arr['audio_url'] = $n->audio_path ? url('storage/' . $n->audio_path) : null;

                return $arr;
            }),
            'count'      => $narrations->count(),
            'approved'   => $narrations->where('is_approved', true)->count(),
        ]);
    }

    public function updateNarration(Request $request, Work $work, WorkNarration $narration)
    {
        abort_if($narration->work_id !== $work->id, 404);

        $data = $request->validate([
            'title'              => 'nullable|string|max:255',
            'intro'              => 'nullable|string',
            'observation_detail' => 'nullable|string',
            'guide_question'     => 'nullable|string',
            'gesture'            => 'nullable|string',
            'audio_text'         => 'nullable|string',
            'safety_note'        => 'nullable|string',
        ]);

        $narration->update($data);

        // Il testo e' cambiato: l'audio TTS va rifatto. Il job cancella il
        // vecchio file e lo ricrea dal nuovo audio_text (in coda: la sintesi su
        // CPU e' lenta e bloccherebbe la risposta).
        SynthesizeNarrationAudioJob::dispatch($narration->id);

        return response()->json($narration->fresh());
    }

    /**
     * Rigenera l'audio TTS di TUTTE le narrazioni dell'opera (che hanno testo).
     * Ogni narrazione e' un job a se': il worker le smaltisce una per una.
     */
    public function generateWorkTts(Work $work)
    {
        $ids = WorkNarration::where('work_id', $work->id)
            ->whereNotNull('audio_text')
            ->where('audio_text', '!=', '')
            ->pluck('id');

        foreach ($ids as $id) {
            SynthesizeNarrationAudioJob::dispatch($id);
        }

        return response()->json([
            'message' => 'Generazione audio avviata',
            'work_id' => $work->id,
            'count'   => $ids->count(),
        ]);
    }

    public function approveNarration(Work $work, WorkNarration $narration, PiperTTSService $tts)
    {
        abort_if($narration->work_id !== $work->id, 404);

        $updates = ['is_approved' => true];

        if (! $narration->audio_path && $narration->audio_text) {
            $audioPath = $tts->synthesize($narration->audio_text);
            if ($audioPath) {
                $updates['audio_path'] = $audioPath;
            }
        }

        $narration->update($updates);
        return response()->json(['approved' => true]);
    }

    public function uploadImage(Request $request, Work $work)
    {
        $request->validate([
            'image' => 'required|image|max:5120', // max 5 MB
        ]);

        // Rimuovi immagine precedente
        if ($work->image_path) {
            // Supporta sia percorsi relativi (/storage/works/...) che URL assoluti (http://...)
            $oldPath = preg_replace('#^(https?://[^/]+)?/storage/#', '', $work->image_path);
            Storage::disk('public')->delete($oldPath);
        }

        $path         = $request->file('image')->store('works', 'public');
        $relativePath = '/storage/' . $path;

        $work->update(['image_path' => $relativePath]);

        return response()->json(['image_path' => url($relativePath)]);
    }
}
