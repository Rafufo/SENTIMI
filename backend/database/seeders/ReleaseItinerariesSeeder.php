<?php

namespace Database\Seeders;

use App\Models\Emotion;
use App\Models\Path;
use App\Models\Place;
use App\Models\Work;
use App\Models\WorkNarration;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ReleaseItinerariesSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $gallery = Place::where('name', "Pinacoteca di Sant'Antonio")->firstOrFail();
            $works = [
                'magi' => 'Adorazione dei Magi',
                'madonna' => 'Madonna delle grazie',
                'polittico' => 'Le opere del polittico smembrato',
                'sposalizio' => 'Sposalizio mistico di Santa Caterina tra i santi Pietro e Paolo',
            ];
            foreach ($works as $key => $title) {
                $works[$key] = $gallery->works()->where('title', $title)->where('is_active', true)
                    ->where('is_validated', true)->firstOrFail();
            }

            $stops = [
                'magi' => ['Cercate le imbarcazioni sullo sfondo prima di tornare alle figure in primo piano.',
                    'Quale dettaglio vi fa pensare a una città reale?'],
                'madonna' => ['Seguite con lo sguardo il confine tra il fondo oro e il parapetto.',
                    'Dove il colore lascia spazio a una sensazione di profondità?'],
                'polittico' => ['Confrontate gli sfondi di due tavole. Osservate dove le linee sembrano proseguire.',
                    'Quali parti immaginereste vicine nel polittico?'],
                'sposalizio' => ['Partite dal centro, dove si incontrano le mani, e seguite il movimento delle figure ai lati.',
                    'Da quale gesto si mette in moto la scena?'],
            ];

            foreach ([
                ['group', 'Sguardi sul Rinascimento', 25, 'Dalla curiosità al confronto', 'curiosità', ['magi', 'madonna', 'polittico', 'sposalizio'], ['curiosità', 'quiete', 'meraviglia', 'apertura']],
                ['group', 'Oro, luce e gesti', 15, 'Dalla quiete alla meraviglia', 'quiete', ['madonna', 'magi', 'sposalizio'], ['quiete', 'meraviglia', 'meraviglia']],
                ['guide', 'Ricomporre il polittico con lo sguardo', 35, 'Dall’osservazione alla scoperta', 'curiosità', ['polittico', 'madonna', 'magi', 'sposalizio'], ['meraviglia', 'quiete', 'curiosità', 'apertura']],
                ['guide', 'La scena prende movimento', 30, 'Dalla meraviglia alla condivisione', 'meraviglia', ['sposalizio', 'polittico', 'magi'], ['meraviglia', 'apertura', 'curiosità']],
                ['solo', 'Quiete — guardare senza fretta', 15, 'Dalla quiete all’attenzione', 'quiete', ['madonna', 'sposalizio', 'polittico'], ['quiete', 'quiete', 'quiete']],
                ['solo', 'Meraviglia — trovare i rimandi', 15, 'Dalla meraviglia alla scoperta', 'meraviglia', ['magi', 'polittico', 'sposalizio'], ['meraviglia', 'meraviglia', 'meraviglia']],
                ['solo', 'Tre opere, tre dettagli', 15, 'Osservazione libera', null, ['madonna', 'magi', 'polittico'], ['apertura', 'apertura', 'apertura']],
            ] as [$mode, $title, $minutes, $direction, $emotion, $order, $tones]) {
                $this->createPath($gallery, $mode, $title, $minutes, $direction, $emotion,
                    array_map(fn ($key, $tone) => [$works[$key], $tone, ...$stops[$key]], $order, $tones));
            }

            $demo = Place::where('name', 'Museo di Demo SENTIMI')->firstOrFail();
            $work = $demo->works()->where('title', 'Studio di luce')->where('is_validated', true)->firstOrFail();
            $text = 'Osserva il contrasto tra la zona illuminata e quella in ombra. Segui la direzione della luce verso il centro della tela.';
            WorkNarration::firstOrCreate(['work_id' => $work->id, 'emotion_name' => 'apertura', 'language' => 'it'], [
                'title' => $work->title, 'intro' => $text,
                'guide_question' => 'Quale parte della tela rimane in ombra?',
                'audio_text' => $text, 'model_used' => 'redazione', 'generated_at' => now(),
                'is_approved' => false,
            ]);
            $steps = [[$work, 'apertura', 'Individuate la zona più luminosa e seguite il passaggio all’ombra.', 'Quale parte della tela rimane in ombra?']];
            $this->createPath($demo, 'group', 'Dal chiaro all’ombra', 10, 'Osservare insieme', null, $steps);
            $this->createPath($demo, 'guide', 'Una lettura della luce', 15, 'Osservazione guidata', null, $steps);
            $this->createPath($demo, 'solo', 'Osservare la luce', 10, 'Osservazione libera', null, $steps);

            // Conserva l’itinerario storico e le sue associazioni, escludendolo dalla pubblicazione.
            Path::where('place_id', $demo->id)->where('title', 'Percorso dalla tensione alla quiete')
                ->whereHas('steps.work', fn ($query) => $query->where('place_id', '!=', $demo->id))
                ->update(['is_active' => false]);
        });
    }

    private function createPath(Place $place, string $mode, string $title, int $minutes, string $direction, ?string $emotion, array $steps): void
    {
        $path = Path::firstOrCreate(['place_id' => $place->id, 'title' => $title, 'visit_mode' => $mode], [
            'duration_minutes' => $minutes,
            'target_direction' => $direction,
            'start_emotion_id' => $emotion ? Emotion::where('name', $emotion)->value('id') : null,
            'audience_type' => 'general',
            'is_template' => $mode === 'group',
            'is_validated' => true,
            'is_active' => true,
        ]);
        if (!$path->wasRecentlyCreated) {
            return;
        }
        foreach ($steps as $index => [$work, $tone, $instruction, $question]) {
            $path->steps()->create([
                'work_id' => $work->id, 'order_index' => $index, 'emotion_name' => $tone,
                'instruction' => $instruction, 'question' => $question,
            ]);
        }
    }
}
