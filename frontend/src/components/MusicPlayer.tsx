import { useState, useRef, useEffect } from 'react'
import { Play, Pause, Music2, X } from 'lucide-react'
import clsx from 'clsx'

export interface Track {
  title: string
  artist?: string
  file: string // path relativo a /music/
  emotion?: string
}

interface Props {
  track: Track
  className?: string
  onDismiss?: () => void
  onTrackError?: () => void
}

export default function MusicPlayer({ track, className, onDismiss, onTrackError }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(false)

  // Resetta al cambio traccia
  useEffect(() => {
    setPlaying(false)
    setProgress(0)
    setError(false)
  }, [track.file])

  const handleError = () => {
    setPlaying(false)
    if (onTrackError) {
      onTrackError()
    } else {
      setError(true)
    }
  }

  const toggle = async () => {
    const a = audioRef.current
    if (!a) return
    if (playing) {
      a.pause()
    } else {
      try { await a.play() } catch { handleError() }
    }
  }

  if (error) return null

  return (
    <div
      className={clsx(
        'sentimi-card flex items-center gap-3 py-3',
        className,
      )}
    >
      <audio
        ref={audioRef}
        src={`/music/${track.file}`}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setProgress(0) }}
        onError={handleError}
        onTimeUpdate={() => {
          const a = audioRef.current
          if (a && a.duration) setProgress(a.currentTime / a.duration)
        }}
      />

      {/* Icona / Play-Pause */}
      <button
        onClick={toggle}
        className={clsx(
          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all',
          playing
            ? 'bg-sentimi-teal text-white'
            : 'bg-sentimi-sabbia text-sentimi-deep hover:bg-sentimi-teal hover:text-white',
        )}
        aria-label={playing ? 'Pausa' : 'Ascolta'}
      >
        {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
      </button>

      {/* Info traccia */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <Music2 size={11} className="text-sentimi-teal flex-shrink-0" />
          <p className="text-xs text-sentimi-teal font-body uppercase tracking-widest">
            Musica per il cammino
          </p>
        </div>
        <p className="text-sm font-sans font-semibold text-sentimi-deep truncate">{track.title}</p>
        {track.artist && (
          <p className="text-xs text-sentimi-muted font-body">{track.artist}</p>
        )}
        {/* Progress bar */}
        {playing && (
          <div className="mt-1.5 h-0.5 bg-sentimi-sabbia rounded-full overflow-hidden">
            <div
              className="h-full bg-sentimi-teal transition-all duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Chiudi */}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="p-1 text-sentimi-muted hover:text-sentimi-deep transition-colors flex-shrink-0"
          aria-label="Chiudi player"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
