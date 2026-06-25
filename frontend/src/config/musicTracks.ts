import type { Track } from '@/components/MusicPlayer'

// ── Playlist per emozione ──────────────────────────────────────────────────
// I file MP3 vanno messi in: frontend/public/music/{cartella}/
// Vedi README.txt in ogni cartella per i nomi esatti dei file.

export const MUSIC_BY_EMOTION: Record<string, Track[]> = {

  // 1. Stupore e Meraviglia
  meraviglia: [
    { title: 'Svefn-g-englar',             artist: 'Sigur Rós',           file: 'meraviglia/sigur_ros_svefn_g_englar.mp3' },
    { title: 'The New Four Seasons – Spring 1', artist: 'Max Richter',    file: 'meraviglia/max_richter_spring1.mp3' },
    { title: 'Splodger',                   artist: 'M83',                  file: 'meraviglia/m83_splodger.mp3' },
    { title: 'Experience',                 artist: 'Ludovico Einaudi',     file: 'meraviglia/einaudi_experience.mp3' },
    { title: 'Conquest of Paradise',       artist: 'Vangelis',             file: 'meraviglia/vangelis_conquest.mp3' },
  ],

  // 2. Introspezione e Silenzio → quiete
  quiete: [
    { title: 'Music for Airports (1/1)',   artist: 'Brian Eno',            file: 'quiete/brian_eno_airports.mp3' },
    { title: 'Merry Christmas Mr. Lawrence', artist: 'Ryuichi Sakamoto',  file: 'quiete/sakamoto_merry_christmas.mp3' },
    { title: 'Porcelain',                  artist: 'Moby',                 file: 'quiete/moby_porcelain.mp3' },
    { title: 'Alone in Kyoto',             artist: 'Air',                  file: 'quiete/air_alone_in_kyoto.mp3' },
    { title: 'Avril 14th',                 artist: 'Aphex Twin',           file: 'quiete/aphex_twin_avril.mp3' },
  ],

  // 3. Tensione e Mistero → tensione
  tensione: [
    { title: 'Cornfield Chase',            artist: 'Hans Zimmer',          file: 'tensione/zimmer_cornfield.mp3' },
    { title: 'Exchange',                   artist: 'Massive Attack',       file: 'tensione/massive_attack_exchange.mp3' },
    { title: 'Campfire',                   artist: 'Jon Hopkins',          file: 'tensione/jon_hopkins_campfire.mp3' },
    { title: 'The Last of Us (Main Theme)',artist: 'Gustavo Santaolalla',  file: 'tensione/santaolalla_tlou..mp3' },
    { title: 'Suspirium',                  artist: 'Thom Yorke',           file: 'tensione/yorke_suspirium.mp3' },
  ],

  // 4. Catarsi e Congedo / Energia Positiva → apertura
  apertura: [
    { title: 'Window',                     artist: 'The Album Leaf',       file: 'apertura/album_leaf_window.mp3' },
    { title: 'Postcards from Far Away',    artist: 'Coldplay',             file: 'apertura/coldplay_postcards.mp3' },
    { title: '29 #Strafford APTS',         artist: 'Bon Iver',             file: 'apertura/bon_iver_strafford.mp3' },
    { title: 'Awake',                      artist: 'Tycho',                file: 'apertura/tycho_awake.mp3' },
    { title: "La Valse d'Amélie",          artist: 'Yann Tiersen',         file: 'apertura/tiersen_amelie.mp3' },
  ],

  // Malinconia → stessa vibe di quiete (Introspezione e Silenzio)
  malinconia: [
    { title: 'Music for Airports (1/1)',   artist: 'Brian Eno',            file: 'malinconia/brian_eno_airports.mp3' },
    { title: 'Merry Christmas Mr. Lawrence', artist: 'Ryuichi Sakamoto',  file: 'malinconia/sakamoto_merry_christmas.mp3' },
    { title: 'Porcelain',                  artist: 'Moby',                 file: 'malinconia/moby_porcelain.mp3' },
    { title: 'Alone in Kyoto',             artist: 'Air',                  file: 'malinconia/air_alone_in_kyoto.mp3' },
    { title: 'Avril 14th',                 artist: 'Aphex Twin',           file: 'malinconia/aphex_twin_avril.mp3' },
  ],

  // Curiosità → stessa vibe di tensione (Tensione e Mistero)
  curiosità: [
    { title: 'Cornfield Chase',            artist: 'Hans Zimmer',          file: 'curiosita/zimmer_cornfield.mp3' },
    { title: 'Exchange',                   artist: 'Massive Attack',       file: 'curiosita/massive_attack_exchange.mp3' },
    { title: 'Campfire',                   artist: 'Jon Hopkins',          file: 'curiosita/jon_hopkins_campfire.mp3' },
    { title: 'The Last of Us (Main Theme)',artist: 'Gustavo Santaolalla',  file: 'curiosita/santaolalla_tlou..mp3' },
    { title: 'Suspirium',                  artist: 'Thom Yorke',           file: 'curiosita/yorke_suspirium.mp3' },
  ],
}

// Fallback: playlist apertura (energia positiva)
export const FALLBACK_TRACKS: Track[] = MUSIC_BY_EMOTION.apertura

export function getTrackForEmotion(emotionName?: string): Track | null {
  const normalized = emotionName?.toLowerCase() ?? ''
  const tracks =
    MUSIC_BY_EMOTION[normalized] ??
    MUSIC_BY_EMOTION[normalized.replace(/à/g, 'a').replace(/è/g, 'e')] ??
    FALLBACK_TRACKS

  if (!tracks?.length) return null
  return tracks[Math.floor(Math.random() * tracks.length)]
}
