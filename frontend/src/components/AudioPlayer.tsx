import { useEffect, useRef, useState } from 'react'
import { Play, Pause, Volume2, FileText } from 'lucide-react'
import clsx from 'clsx'

type AudioMode = 'audio' | 'text' | 'both'

interface Props {
  audioUrl?: string
  transcription?: string
  autoPlay?: boolean
  className?: string
}

export default function AudioPlayer({ audioUrl, transcription, autoPlay = false, className }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [mode, setMode] = useState<AudioMode>(audioUrl ? 'both' : 'text')
  const [showTranscription, setShowTranscription] = useState(!audioUrl)

  useEffect(() => {
    if (autoPlay && audioUrl && audioRef.current) {
      audioRef.current.play().catch(() => {})
    }
  }, [autoPlay, audioUrl])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
    } else {
      audio.play().catch(() => {})
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className={clsx('sentimi-card space-y-4', className)}>
      {/* Mode selector */}
      {audioUrl && transcription && (
        <div className="flex gap-2 text-sm">
          {(['audio', 'text', 'both'] as AudioMode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setShowTranscription(m !== 'audio') }}
              className={clsx(
                'px-3 py-1 rounded-full border transition-colors',
                mode === m
                  ? 'bg-sentimi-accent text-white border-sentimi-accent'
                  : 'border-white/20 text-sentimi-muted hover:border-white/40'
              )}
            >
              {m === 'audio' ? 'Solo audio' : m === 'text' ? 'Solo testo' : 'Audio + testo'}
            </button>
          ))}
        </div>
      )}

      {/* Audio controls */}
      {audioUrl && (mode === 'audio' || mode === 'both') && (
        <div className="flex items-center gap-4">
          <button
            onClick={toggle}
            className="w-12 h-12 rounded-full bg-sentimi-accent flex items-center justify-center hover:bg-red-600 transition-colors flex-shrink-0"
            aria-label={isPlaying ? 'Pausa' : 'Riproduci'}
          >
            {isPlaying ? <Pause size={20} className="text-white" /> : <Play size={20} className="text-white ml-0.5" />}
          </button>

          <div className="flex-1 space-y-1">
            <div className="flex justify-between text-xs text-sentimi-muted">
              <span>{formatTime(progress)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full cursor-pointer" onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              const ratio = (e.clientX - rect.left) / rect.width
              if (audioRef.current) {
                audioRef.current.currentTime = ratio * duration
              }
            }}>
              <div
                className="h-full bg-sentimi-accent rounded-full transition-all"
                style={{ width: `${duration ? (progress / duration) * 100 : 0}%` }}
              />
            </div>
          </div>

          <Volume2 size={18} className="text-sentimi-muted flex-shrink-0" />
        </div>
      )}

      {/* Transcription */}
      {showTranscription && transcription && (
        <div className="text-sentimi-light/80 text-sm leading-relaxed border-t border-white/10 pt-4 font-sans">
          <div className="flex items-center gap-2 mb-2 text-sentimi-muted text-xs">
            <FileText size={14} />
            <span>Trascrizione</span>
          </div>
          <p className="italic">{transcription}</p>
        </div>
      )}

      {!audioUrl && !transcription && (
        <p className="text-sentimi-muted text-sm italic">Audio non disponibile per questa opera.</p>
      )}

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={() => setProgress(audioRef.current?.currentTime ?? 0)}
          onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
          preload="metadata"
        />
      )}
    </div>
  )
}
