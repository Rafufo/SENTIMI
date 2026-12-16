import type { Track } from '@/components/MusicPlayer'

// ── Playlist per modo di visita ───────────────────────────────────────────
// Registrazioni di Kimiko Ishizaka in pubblico dominio:
//   - The Open Goldberg Variations (CC0) — archive.org/details/The_Open_Goldberg_Variations-11823
//   - The Open Well-Tempered Clavier, Libro I (pubblico dominio) — archive.org/details/bach-well-tempered-clavier-book-1
// Nessun diritto d'autore né connesso: si possono ospitare e diffondere liberamente.
// I file MP3 stanno in frontend/public/music/{cartella}/ (vedi README.txt).

const ARTIST = 'J.S. Bach · Kimiko Ishizaka'

export const MUSIC_BY_EMOTION: Record<string, Track[]> = {
  // quiete: visita lenta, soste lunghe
  quiete: [
    { title: 'Variazioni Goldberg, Aria', artist: ARTIST, file: 'quiete/goldberg_aria.mp3' },
    { title: 'Variazioni Goldberg, Variazione 13', artist: ARTIST, file: 'quiete/goldberg_var13.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 1 in do maggiore', artist: ARTIST, file: 'quiete/wtc1_preludio01_do_maggiore.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 9 in mi maggiore', artist: ARTIST, file: 'quiete/wtc1_preludio09_mi_maggiore.mp3' },
  ],
  // meraviglia: sguardi larghi, poi i dettagli
  meraviglia: [
    { title: 'Variazioni Goldberg, Variazione 16 (Ouverture)', artist: ARTIST, file: 'meraviglia/goldberg_var16_ouverture.mp3' },
    { title: 'Variazioni Goldberg, Variazione 14', artist: ARTIST, file: 'meraviglia/goldberg_var14.mp3' },
    { title: 'Variazioni Goldberg, Variazione 29', artist: ARTIST, file: 'meraviglia/goldberg_var29.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 3 in do diesis maggiore', artist: ARTIST, file: 'meraviglia/wtc1_preludio03_do_diesis_maggiore.mp3' },
  ],
  // tensione: ritmo chiaro, pulsazione stabile
  tensione: [
    { title: 'Clavicembalo ben temperato I, Preludio 2 in do minore', artist: ARTIST, file: 'tensione/wtc1_preludio02_do_minore.mp3' },
    { title: 'Clavicembalo ben temperato I, Fuga 2 in do minore', artist: ARTIST, file: 'tensione/wtc1_fuga02_do_minore.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 6 in re minore', artist: ARTIST, file: 'tensione/wtc1_preludio06_re_minore.mp3' },
    { title: 'Variazioni Goldberg, Variazione 4', artist: ARTIST, file: 'tensione/goldberg_var04.mp3' },
  ],
  // apertura: leggera, in avanti
  apertura: [
    { title: 'Variazioni Goldberg, Variazione 1', artist: ARTIST, file: 'apertura/goldberg_var01.mp3' },
    { title: 'Variazioni Goldberg, Variazione 7', artist: ARTIST, file: 'apertura/goldberg_var07.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 21 in si bemolle maggiore', artist: ARTIST, file: 'apertura/wtc1_preludio21_si_bemolle_maggiore.mp3' },
    { title: 'Variazioni Goldberg, Variazione 30 (Quodlibet)', artist: ARTIST, file: 'apertura/goldberg_var30_quodlibet.mp3' },
  ],
  // malinconia: raccolta, il tempo di restare
  malinconia: [
    { title: 'Variazioni Goldberg, Variazione 25', artist: ARTIST, file: 'malinconia/goldberg_var25.mp3' },
    { title: 'Variazioni Goldberg, Variazione 15', artist: ARTIST, file: 'malinconia/goldberg_var15.mp3' },
    { title: 'Variazioni Goldberg, Variazione 21', artist: ARTIST, file: 'malinconia/goldberg_var21.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 8 in mi bemolle minore', artist: ARTIST, file: 'malinconia/wtc1_preludio08_mi_bemolle_minore.mp3' },
    { title: 'Clavicembalo ben temperato I, Preludio 22 in si bemolle minore', artist: ARTIST, file: 'malinconia/wtc1_preludio22_si_bemolle_minore.mp3' },
  ],
  // curiosita: voci che dialogano, dettagli da seguire
  curiosita: [
    { title: 'Variazioni Goldberg, Variazione 10 (Fughetta)', artist: ARTIST, file: 'curiosita/goldberg_var10_fughetta.mp3' },
    { title: 'Variazioni Goldberg, Variazione 3 (Canone)', artist: ARTIST, file: 'curiosita/goldberg_var03_canone.mp3' },
    { title: 'Clavicembalo ben temperato I, Fuga 1 in do maggiore', artist: ARTIST, file: 'curiosita/wtc1_fuga01_do_maggiore.mp3' },
    { title: 'Variazioni Goldberg, Variazione 5', artist: ARTIST, file: 'curiosita/goldberg_var05.mp3' },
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
