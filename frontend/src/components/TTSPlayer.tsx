import { useState, useEffect, useRef } from 'react'
import { Play, Pause, Square, Volume2 } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  text: string
  audioUrl?: string | null
  lang?: string
  className?: string
}

type TTSState = 'idle' | 'playing' | 'paused'

export default function TTSPlayer({ text, audioUrl, lang = 'it-IT', className }: Props) {
  const [state, setState] = useState<TTSState>('idle')
  const [supported, setSupported] = useState(true)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const useRealAudio = Boolean(audioUrl)

  // Stop everything when text/url changes; cancel speech on unmount
  useEffect(() => {
    if (useRealAudio) {
      const a = audioRef.current
      if (a) { a.pause(); a.currentTime = 0 }
    } else {
      window.speechSynthesis?.cancel()
      if (! ('speechSynthesis' in window)) setSupported(false)
    }
    setState('idle')
    return () => { window.speechSynthesis?.cancel() }
  }, [text, audioUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Real audio (Piper WAV) ─────────────────────────────────
  const playReal = () => {
    const a = audioRef.current
    if (! a) return
    if (state === 'paused') { a.play(); return }
    a.currentTime = 0
    a.play()
  }
  const pauseReal  = () => audioRef.current?.pause()
  const stopReal   = () => {
    const a = audioRef.current
    if (a) { a.pause(); a.currentTime = 0 }
    setState('idle')
  }

  // ── Web Speech API fallback ────────────────────────────────
  const buildUtterance = () => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang   = lang
    u.rate   = 0.82
    u.pitch  = 0.95
    u.volume = 1.0
    const voices = window.speechSynthesis.getVoices()
    const itVoice =
      voices.find((v) => v.lang === 'it-IT' && v.name.includes('Google')) ??
      voices.find((v) => v.lang.startsWith('it-') && v.name.includes('Google')) ??
      voices.find((v) => v.lang === 'it-IT') ??
      voices.find((v) => v.lang.startsWith('it'))
    if (itVoice) u.voice = itVoice
    u.onstart  = () => setState('playing')
    u.onpause  = () => setState('paused')
    u.onresume = () => setState('playing')
    u.onend    = () => setState('idle')
    u.onerror  = () => setState('idle')
    return u
  }
  const playFb = () => {
    if (state === 'paused') { window.speechSynthesis.resume(); return }
    window.speechSynthesis.cancel()
    const u = buildUtterance()
    utteranceRef.current = u
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.speak(u)
    } else {
      window.speechSynthesis.speak(u)
    }
  }
  const pauseFb = () => window.speechSynthesis.pause()
  const stopFb  = () => { window.speechSynthesis.cancel(); setState('idle') }

  const toggle = useRealAudio
    ? () => (state === 'playing' ? pauseReal() : playReal())
    : () => (state === 'playing' ? pauseFb()  : playFb())
  const stop = useRealAudio ? stopReal : stopFb

  if (! useRealAudio && ! supported) return null

  return (
    <div className={clsx('flex items-center gap-3', className)}>
      {useRealAudio && (
        <audio
          ref={audioRef}
          src={audioUrl!}
          preload="none"
          onPlay={()   => setState('playing')}
          onPause={()  => setState('paused')}
          onEnded={()  => setState('idle')}
          onError={()  => setState('idle')}
          style={{ display: 'none' }}
        />
      )}

      {/* Play / Pause */}
      <button
        onClick={toggle}
        className={clsx(
          'w-12 h-12 rounded-full flex items-center justify-center transition-all flex-shrink-0',
          state === 'playing'
            ? 'bg-sentimi-teal text-white shadow-lg shadow-sentimi-teal/20 scale-105'
            : 'bg-sentimi-sabbia text-sentimi-deep hover:bg-sentimi-teal hover:text-white',
        )}
        aria-label={state === 'playing' ? 'Pausa lettura' : 'Ascolta la narrazione'}
      >
        {state === 'playing' ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
      </button>

      {/* Waveform / label */}
      <div className="flex items-center gap-1 flex-1">
        {state === 'playing' ? (
          <div className="flex items-end gap-0.5 h-6">
            {[1, 2, 3, 4, 5, 4, 3].map((h, i) => (
              <div
                key={i}
                className="w-1 rounded-full bg-sentimi-teal/70"
                style={{
                  height: `${h * 4}px`,
                  animation: 'tts-wave 0.8s ease-in-out infinite',
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sentimi-muted text-sm font-body">
            <Volume2 size={14} />
            <span>{state === 'paused' ? 'In pausa' : 'Ascolta la narrazione'}</span>
          </div>
        )}
      </div>

      {/* Stop */}
      {state !== 'idle' && (
        <button
          onClick={stop}
          className="p-2 rounded-lg bg-sentimi-sabbia/60 text-sentimi-muted hover:text-sentimi-deep hover:bg-sentimi-sabbia transition-colors"
          aria-label="Ferma lettura"
        >
          <Square size={14} />
        </button>
      )}

      <style>{`
        @keyframes tts-wave {
          0%, 100% { transform: scaleY(0.4); }
          50%       { transform: scaleY(1); }
        }
      `}</style>
    </div>
  )
}
