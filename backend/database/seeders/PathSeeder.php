<?php

namespace Database\Seeders;

use App\Models\Emotion;
use App\Models\Path;
use App\Models\PathStep;
use App\Models\Place;
use App\Models\Room;
use App\Models\Work;
use App\Models\WorkDetail;
use Illuminate\Database\Seeder;

class PathSeeder extends Seeder
{
    public function run(): void
    {
        $place = Place::first();
        if (! $place) {
            $this->command->error('Nessun luogo trovato. Esegui prima DatabaseSeeder.');
            return;
        }

        // ----------------------------------------------------------------
        // Sale (crea se non esistono)
        // ----------------------------------------------------------------
        $rooms = $this->ensureRooms($place->id);

        // ----------------------------------------------------------------
        // Opere (almeno 6, una per emozione)
        // ----------------------------------------------------------------
        $works = $this->ensureWorks($place->id, $rooms);

        // ----------------------------------------------------------------
        // Percorsi: uno per ogni emozione di partenza + fallback
        // ----------------------------------------------------------------
        $emotions = Emotion::all()->keyBy('name');

        $arcDefs = [
            // [start_emotion, target_direction, title, audience_type]
            ['quiete',     'quiete→meraviglia',     'Dalla quiete alla meraviglia',       'general'],
            ['meraviglia', 'meraviglia→apertura',   'Dalla meraviglia all\'apertura',      'general'],
            ['tensione',   'tensione→quiete',        'Dalla tensione alla quiete',          'general'],
            ['apertura',   'apertura→curiosità',     'Dall\'apertura alla curiosità',       'family'],
            ['malinconia', 'malinconia→quiete',      'Dalla malinconia alla quiete',        'general'],
            ['curiosità',  'curiosità→meraviglia',   'Dalla curiosità alla meraviglia',     'school'],
        ];

        foreach ($arcDefs as [$emotionName, $direction, $title, $audience]) {
            $emotion = $emotions[$emotionName] ?? null;
            if (! $emotion) continue;

            $path = Path::firstOrCreate(
                ['place_id' => $place->id, 'title' => $title],
                [
                    'start_emotion_id' => $emotion->id,
                    'target_direction' => $direction,
                    'duration_minutes' => 30,
                    'audience_type'    => $audience,
                    'is_template'      => true,
                    'is_validated'     => true,
                    'is_active'        => true,
                ]
            );

            $this->seedSteps($path, $emotionName, $works, $place->id);
        }

        // Percorso fallback (nessuna emozione specifica → start_emotion_id NULL)
        $fallback = Path::firstOrCreate(
            ['place_id' => $place->id, 'title' => 'Visita libera'],
            [
                'start_emotion_id' => null,
                'target_direction' => 'esplorazione',
                'duration_minutes' => 20,
                'audience_type'    => 'general',
                'is_template'      => true,
                'is_validated'     => true,
                'is_active'        => true,
            ]
        );

        $this->seedSteps($fallback, 'fallback', $works, $place->id);

        $this->command->info('PathSeeder: ' . count($arcDefs) . ' percorsi + 1 fallback creati.');
    }

    // ----------------------------------------------------------------

    private function ensureRooms(int $placeId): array
    {
        $defs = [
            ['Sala della Quiete',        'Opere contemplative',      100, 150],
            ['Sala della Meraviglia',     'Installazioni luminose',   300, 150],
            ['Sala della Tensione',       'Arte drammatica e grunge', 100, 350],
            ['Sala dell\'Apertura',       'Arte figurativa aperta',   300, 350],
            ['Sala della Malinconia',     'Ritratti e paesaggi',      100, 550],
            ['Sala della Curiosità',      'Arte interattiva',         300, 550],
        ];

        $rooms = [];
        foreach ($defs as [$name, $desc, $x, $y]) {
            $rooms[$name] = Room::firstOrCreate(
                ['place_id' => $placeId, 'name' => $name],
                ['description' => $desc, 'map_x' => $x, 'map_y' => $y]
            );
        }
        return $rooms;
    }

    private function ensureWorks(int $placeId, array $rooms): array
    {
        $defs = [
            'quiete' => [
                'title'       => 'Studio di luce',
                'author'      => 'Artista Demo',
                'period'      => 'Contemporaneo',
                'description' => 'Un gioco di luce e ombra che invita alla contemplazione.',
                'room'        => 'Sala della Quiete',
                'detail'      => [
                    'title'              => 'La luce sulla tela',
                    'description'        => 'La luce cade obliqua sul centro della tela, creando un contrasto netto con le zone d\'ombra.',
                    'observation_prompt' => 'Dove cade la luce? Cosa rimane in ombra?',
                    'audio_transcription'=> 'Sei davanti a Studio di luce. Lascia che il contrasto tra luce e ombra parli a te.',
                    'emotion_tags'       => ['quiete', 'meraviglia'],
                ],
            ],
            'meraviglia' => [
                'title'       => 'Costellazione di frammenti',
                'author'      => 'Artista Demo',
                'period'      => 'Contemporaneo',
                'description' => 'Migliaia di specchi riflettono la luce in ogni direzione, creando un universo di riflessi.',
                'room'        => 'Sala della Meraviglia',
                'detail'      => [
                    'title'              => 'Riflessi all\'infinito',
                    'description'        => 'Ogni frammento rimanda la luce agli altri in un gioco di rimandi senza fine.',
                    'observation_prompt' => 'Quante versioni di te stesso riesci a scorgere?',
                    'audio_transcription'=> 'Stai guardando Costellazione di frammenti. Ogni specchio riflette la luce degli altri.',
                    'emotion_tags'       => ['meraviglia', 'curiosità'],
                ],
            ],
            'tensione' => [
                'title'       => 'Figura in caduta',
                'author'      => 'Artista Demo',
                'period'      => 'XX secolo',
                'description' => 'Una figura umana sospesa tra caduta e volo, in equilibrio precario.',
                'room'        => 'Sala della Tensione',
                'detail'      => [
                    'title'              => 'Il momento prima',
                    'description'        => 'La scultura congela l\'attimo prima dell\'impatto, quando tutto è ancora possibile.',
                    'observation_prompt' => 'Caduta o volo? Cosa vedi nella postura della figura?',
                    'audio_transcription'=> 'Davanti a te c\'è Figura in caduta. Respira lentamente e osserva.',
                    'emotion_tags'       => ['tensione', 'apertura'],
                ],
            ],
            'apertura' => [
                'title'       => 'Orizzonte aperto',
                'author'      => 'Artista Demo',
                'period'      => 'Contemporaneo',
                'description' => 'Un grande paesaggio marino che sembra estendersi oltre la tela.',
                'room'        => 'Sala dell\'Apertura',
                'detail'      => [
                    'title'              => 'La linea dell\'orizzonte',
                    'description'        => 'Il mare incontra il cielo in una linea che divide e al tempo stesso connette.',
                    'observation_prompt' => 'Cosa c\'è oltre l\'orizzonte che dipinge?',
                    'audio_transcription'=> 'Sei davanti a Orizzonte aperto. Lascia che il tuo sguardo si perda in lontananza.',
                    'emotion_tags'       => ['apertura', 'meraviglia'],
                ],
            ],
            'malinconia' => [
                'title'       => 'Finestra di marzo',
                'author'      => 'Artista Demo',
                'period'      => 'XIX secolo',
                'description' => 'Una finestra con la pioggia, una figura di spalle che guarda fuori.',
                'room'        => 'Sala della Malinconia',
                'detail'      => [
                    'title'              => 'Dietro il vetro',
                    'description'        => 'La figura non ha volto: ognuno può riconoscersi in lei.',
                    'observation_prompt' => 'Cosa sta aspettando questa figura? Cosa vede al di là del vetro?',
                    'audio_transcription'=> 'Sei davanti a Finestra di marzo. Cosa sente chi guarda così?',
                    'emotion_tags'       => ['malinconia', 'quiete'],
                ],
            ],
            'curiosità' => [
                'title'       => 'Meccanismo invisibile',
                'author'      => 'Artista Demo',
                'period'      => 'Contemporaneo',
                'description' => 'Un\'installazione cinetica: ingranaggi che si muovono senza motore apparente.',
                'room'        => 'Sala della Curiosità',
                'detail'      => [
                    'title'              => 'Come funziona?',
                    'description'        => 'Il movimento è continuo, ciclico, ma l\'origine rimane nascosta.',
                    'observation_prompt' => 'Riesci a capire cosa muove il meccanismo?',
                    'audio_transcription'=> 'Davanti a Meccanismo invisibile. Osserva il movimento. Da dove viene l\'energia?',
                    'emotion_tags'       => ['curiosità', 'meraviglia'],
                ],
            ],
        ];

        $works = [];
        foreach ($defs as $key => $def) {
            $room = $rooms[$def['room']] ?? null;
            $work = Work::firstOrCreate(
                ['place_id' => $placeId, 'title' => $def['title']],
                [
                    'room_id'      => $room?->id,
                    'author'       => $def['author'],
                    'period'       => $def['period'],
                    'description'  => $def['description'],
                    'is_validated' => true,
                    'is_active'    => true,
                ]
            );

            $d = $def['detail'];
            $detail = WorkDetail::firstOrCreate(
                ['work_id' => $work->id, 'title' => $d['title']],
                [
                    'description'         => $d['description'],
                    'observation_prompt'  => $d['observation_prompt'],
                    'audio_transcription' => $d['audio_transcription'],
                    'emotion_tags'        => $d['emotion_tags'],
                    'is_validated'        => true,
                    'sort_order'          => 0,
                ]
            );

            $works[$key] = ['work' => $work, 'detail' => $detail, 'room' => $room];
        }

        return $works;
    }

    private function seedSteps(Path $path, string $emotionKey, array $works, int $placeId): void
    {
        // Già ha step? Skip
        if ($path->steps()->count() > 0) return;

        // Definizioni step per ogni arco emotivo
        $stepDefs = [
            'quiete' => [
                ['emotion' => 'quiete', 'instruction' => 'Recati nella Sala della Quiete. Fermati al centro.', 'question' => 'Cosa ti colpisce per primo?', 'gesture' => 'Respira profondamente tre volte prima di avvicinarti.'],
                ['emotion' => 'meraviglia', 'instruction' => 'Spostati nella Sala della Meraviglia.', 'question' => 'Come cambia la tua percezione in questo spazio?', 'gesture' => 'Cammina lentamente intorno all\'installazione.'],
            ],
            'meraviglia' => [
                ['emotion' => 'meraviglia', 'instruction' => 'Inizia dalla Sala della Meraviglia.', 'question' => 'Cosa ti sorprende di più?', 'gesture' => 'Avvicinati gradualmente all\'opera.'],
                ['emotion' => 'apertura', 'instruction' => 'Prosegui verso la Sala dell\'Apertura.', 'question' => 'Cosa si apre in te osservando questo spazio?', 'gesture' => 'Allarga le braccia lentamente, poi riportale al corpo.'],
            ],
            'tensione' => [
                ['emotion' => 'tensione', 'instruction' => 'Recati nella Sala della Tensione. Osserva da lontano.', 'question' => 'Da lontano, quale punto ti attira per primo?', 'gesture' => 'Rimani immobile per un minuto.'],
                ['emotion' => 'quiete', 'instruction' => 'Ora spostati nella Sala della Quiete.', 'question' => 'Come si trasforma la tensione a contatto con la quiete?', 'gesture' => 'Chiudi gli occhi per 10 secondi, poi riaprili lentamente.'],
            ],
            'apertura' => [
                ['emotion' => 'apertura', 'instruction' => 'Parti dalla Sala dell\'Apertura.', 'question' => 'Cosa ti invita a esplorare?', 'gesture' => 'Avvicinati quanto basta per vedere il bordo dell\'opera, senza toccarla.'],
                ['emotion' => 'curiosità', 'instruction' => 'Raggiungi la Sala della Curiosità.', 'question' => 'Cosa vorresti sapere di più su questo meccanismo?', 'gesture' => 'Annota mentalmente tre domande che ti vengono.'],
            ],
            'malinconia' => [
                ['emotion' => 'malinconia', 'instruction' => 'Vai nella Sala della Malinconia. Siediti se puoi.', 'question' => 'Quale dettaglio di quest\'opera ti trattiene più a lungo?', 'gesture' => 'Posa una mano sul cuore per un momento.'],
                ['emotion' => 'quiete', 'instruction' => 'Spostati nella Sala della Quiete.', 'question' => 'Dove si posa lo sguardo quando smetti di cercare?', 'gesture' => 'Respira lentamente: 4 secondi in, 6 secondi fuori.'],
            ],
            'curiosità' => [
                ['emotion' => 'curiosità', 'instruction' => 'Inizia dalla Sala della Curiosità.', 'question' => 'Qual è il primo mistero che percepisci?', 'gesture' => 'Gira intorno all\'installazione due volte.'],
                ['emotion' => 'meraviglia', 'instruction' => 'Entra nella Sala della Meraviglia.', 'question' => 'Cosa ti stupisce ancora di più rispetto alla sala precedente?', 'gesture' => 'Fermati e lascia che i riflessi ti avvolgano per un minuto.'],
            ],
            'fallback' => [
                ['emotion' => 'quiete', 'instruction' => 'Puoi iniziare da dove preferisci. Segui l\'istinto.', 'question' => 'Cosa ti attira in questo spazio?', 'gesture' => 'Cammina lentamente senza meta per due minuti.'],
                ['emotion' => 'apertura', 'instruction' => 'Continua il tuo percorso personale.', 'question' => 'Cosa hai scoperto di inaspettato?', 'gesture' => 'Fermati davanti all\'opera che ti colpisce di più.'],
            ],
        ];

        $steps = $stepDefs[$emotionKey] ?? $stepDefs['fallback'];

        foreach ($steps as $i => $step) {
            $wData = $works[$step['emotion']] ?? $works['quiete'] ?? null;
            if (! $wData) continue;

            PathStep::firstOrCreate(
                ['path_id' => $path->id, 'order_index' => $i],
                [
                    'work_id'     => $wData['work']->id,
                    'detail_id'   => $wData['detail']->id,
                    'instruction' => $step['instruction'],
                    'question'    => $step['question'],
                    'gesture'     => $step['gesture'],
                ]
            );
        }
    }
}
