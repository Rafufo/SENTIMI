<?php

namespace Database\Seeders;

use App\Models\AiSource;
use App\Models\Emotion;
use App\Models\Path;
use App\Models\PathStep;
use App\Models\Place;
use App\Models\Room;
use App\Models\User;
use App\Models\Work;
use App\Models\WorkDetail;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Ruoli
        foreach (['admin', 'curator', 'internal_guide', 'group_leader'] as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }

        // Admin di default
        $admin = User::firstOrCreate(
            ['email' => 'admin@sentimi.it'],
            ['name' => 'Admin SENTIMI', 'password' => Hash::make('sentimi2024')]
        );
        $admin->syncRoles(['admin']);

        // Emozioni base
        $emotions = [
            ['name' => 'quiete',    'axis' => 'valence', 'color' => '#6B8FA0', 'safe_copy' => 'Ti proponiamo una visita lenta, con soste lunghe e poche parole.',           'sort_order' => 1],
            ['name' => 'meraviglia','axis' => 'arousal', 'color' => '#F5A623', 'safe_copy' => 'Ti proponiamo una visita che si lascia sorprendere: sguardi larghi, poi i dettagli.',          'sort_order' => 2],
            ['name' => 'tensione',  'axis' => 'arousal', 'color' => '#C0392B', 'safe_copy' => 'Ti proponiamo una visita con un ritmo chiaro: tappe brevi, una cosa alla volta.',                  'sort_order' => 3],
            ['name' => 'apertura',  'axis' => 'valence', 'color' => '#27AE60', 'safe_copy' => 'Ti proponiamo una visita aperta, con domande da portare con te.',               'sort_order' => 4],
            ['name' => 'malinconia','axis' => 'valence', 'color' => '#8E44AD', 'safe_copy' => 'Ti proponiamo una visita raccolta, con il tempo di restare davanti alle opere.',           'sort_order' => 5],
            ['name' => 'curiosità', 'axis' => 'arousal', 'color' => '#2980B9', 'safe_copy' => 'Ti proponiamo una visita da esplorare, ricca di dettagli da scoprire.',        'sort_order' => 6],
        ];

        foreach ($emotions as $e) {
            Emotion::firstOrCreate(['name' => $e['name']], $e);
        }

        // Luogo di esempio
        $place = Place::firstOrCreate(
            ['name' => 'Museo di Demo SENTIMI'],
            [
                'type'        => 'museum',
                'description' => 'Un museo dimostrativo per testare la piattaforma SENTIMI.',
                'address'     => 'Via del Museo 1, 00100 Roma',
                'is_active'   => true,
            ]
        );

        // Sala
        $room = Room::firstOrCreate(
            ['place_id' => $place->id, 'name' => 'Sala della Quiete'],
            ['description' => 'Sala dedicata alle opere contemplative.', 'map_x' => 100, 'map_y' => 150]
        );

        // Opera di esempio
        $work = Work::firstOrCreate(
            ['place_id' => $place->id, 'title' => 'Studio di luce'],
            [
                'room_id'      => $room->id,
                'author'       => 'Artista Demo',
                'period'       => 'Contemporaneo',
                'description'  => 'Un gioco di luce e ombra che invita alla contemplazione.',
                'is_validated' => true,
                'is_active'    => true,
            ]
        );

        // Dettaglio opera
        $detail = WorkDetail::firstOrCreate(
            ['work_id' => $work->id, 'title' => 'La luce sulla tela'],
            [
                'description'          => 'La luce cade obliqua sul centro della tela, creando un contrasto netto.',
                'emotion_tags'         => ['quiete', 'meraviglia'],
                'observation_prompt'   => 'Dove cade la luce? Cosa rimane in ombra?',
                'audio_transcription'  => 'Sei davanti a Studio di luce. Osserva come la luce attraversa la superficie. Nota il contrasto tra luce e ombra. Lascia che il tuo sguardo si soffermi sul dettaglio che ti colpisce di più.',
                'is_validated'         => true,
                'sort_order'           => 0,
            ]
        );

        // Percorso template
        $quieteEmotion = Emotion::where('name', 'quiete')->first();
        $path = Path::firstOrCreate(
            ['place_id' => $place->id, 'title' => 'Percorso dalla tensione alla quiete'],
            [
                'start_emotion_id' => Emotion::where('name', 'tensione')->value('id'),
                'target_direction' => 'tensione→quiete',
                'duration_minutes' => 30,
                'audience_type'    => 'general',
                'is_template'      => true,
                'is_validated'     => true,
                'is_active'        => true,
            ]
        );

        PathStep::firstOrCreate(
            ['path_id' => $path->id, 'order_index' => 0],
            [
                'work_id'     => $work->id,
                'detail_id'   => $detail->id,
                'instruction' => 'Recati nella Sala della Quiete. Fermati davanti all\'opera.',
                'question'    => 'Cosa percepisci osservando questa opera?',
                'gesture'     => 'Chiudi gli occhi per 10 secondi, poi riaprili lentamente.',
            ]
        );

        // Curatore di esempio
        $curator = User::firstOrCreate(
            ['email' => 'curatore@sentimi.it'],
            ['name' => 'Curatore Demo', 'password' => Hash::make('sentimi2024'), 'place_id' => $place->id]
        );
        $curator->syncRoles(['curator']);

        // Fonti AI approvate di esempio (usate dal RAG)
        $aiSources = [
            [
                'source_type' => 'curatorial_text',
                'title'       => 'Nota curatoriale: Studio di luce',
                'content'     => 'Studio di luce esplora il rapporto tra visibilità e assenza. L\'artista usa la luce come agente trasformativo: non illumina soltanto, ma rivela ciò che normalmente rimane nascosto. L\'opera invita lo spettatore a interrogarsi su soglie e transizioni.',
                'approved'    => true,
            ],
            [
                'source_type' => 'archive',
                'title'       => 'Contesto storico-artistico',
                'content'     => 'La tradizione dell\'arte della luce affonda le radici nel Seicento olandese. Dall\'effetto chiaroscuro di Rembrandt alle installazioni luminose contemporanee, la luce in arte ha sempre svolto una funzione narrativa e simbolica oltre che estetica.',
                'approved'    => true,
            ],
            [
                'source_type' => 'guide_note',
                'title'       => 'Fonte RAG: fenomenologia della quiete',
                'content'     => 'In ambito estetico, la quiete non indica assenza di contenuto ma una particolare qualità dell\'attenzione. Un\'opera che genera quiete invita lo spettatore a rallentare la percezione e ad abitare il momento della visione.',
                'approved'    => false,
            ],
        ];

        foreach ($aiSources as $s) {
            AiSource::firstOrCreate(
                ['place_id' => $place->id, 'title' => $s['title']],
                array_merge($s, ['place_id' => $place->id])
            );
        }

        // Utente guida interna di esempio
        $guide = User::firstOrCreate(
            ['email' => 'guida@sentimi.it'],
            ['name' => 'Guida Demo', 'password' => Hash::make('sentimi2024'), 'place_id' => $place->id]
        );
        $guide->syncRoles(['internal_guide']);

        // Utente capogruppo di esempio
        $leader = User::firstOrCreate(
            ['email' => 'capogruppo@sentimi.it'],
            ['name' => 'Capogruppo Demo', 'password' => Hash::make('sentimi2024')]
        );
        $leader->syncRoles(['group_leader']);

        // Percorsi per ogni combinazione emotiva
        $this->call(PathSeeder::class);

        $this->command->info('Seeder SENTIMI completato.');
    }
}
