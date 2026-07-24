import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSoloStore } from '@/store/sessionStore'
import { soloApi, aiApi } from '@/api/endpoints'
import NarrationCard from '@/components/NarrationCard'
import MapDisplay from '@/components/MapDisplay'
import TTSPlayer from '@/components/TTSPlayer'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { AiNarration } from '@/types'
import {
  ChevronRight, Flag, Map, Wind, Coffee, Volume2,
  Zap, MapPin, Navigation, CheckCircle2, ArrowRight,
} from 'lucide-react'
import clsx from 'clsx'
import MusicPlayer from '@/components/MusicPlayer'
import { MUSIC_BY_EMOTION, FALLBACK_TRACKS } from '@/config/musicTracks'

const BCP47: Record<string, string> = { it: 'it-IT', en: 'en-US', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' }

const TRIGGER_ICONS: Record<string, React.ElementType> = {
  tea: Coffee, scent: Wind, audio: Volume2,
}
const TRIGGER_LABELS: Record<string, string> = {
  manual: 'Chiedi alla guida',
  assisted: 'Disponibile in sala',
  automatic_future: 'Stimolo ambientale',
}

type Phase = 'navigate' | 'view'

export default function WorkPage() {
  const navigate = useNavigate()
  const { stepIndex: stepIndexParam } = useParams<{ stepIndex: string }>()
  const stepIndex = Number(stepIndexParam ?? 0)

  const { path, token, dominantEmotion, language, advanceStep } = useSoloStore()
  const [phase, setPhase] = useState<Phase>('navigate')
  const [narration, setNarration] = useState<AiNarration | null>(null)
  const [isFallback, setIsFallback] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showMap, setShowMap] = useState(false)
  const [musicDismissed, setMusicDismissed] = useState(false)

  const emotionTracks = (() => {
    const name = dominantEmotion?.name?.toLowerCase() ?? ''
    return MUSIC_BY_EMOTION[name]
      ?? MUSIC_BY_EMOTION[name.replace(/à/g, 'a').replace(/è/g, 'e')]
      ?? FALLBACK_TRACKS
  })()
  const [trackIndex, setTrackIndex] = useState(() =>
    Math.floor(Math.random() * emotionTracks.length)
  )
  const currentTrack = emotionTracks[trackIndex] ?? null

  const handleTrackError = () => {
    const next = (trackIndex + 1) % emotionTracks.length
    if (next !== trackIndex) setTrackIndex(next)
    else setMusicDismissed(true)
  }

  const step = path?.steps[stepIndex]
  const isLastStep = stepIndex === (path?.steps.length ?? 1) - 1

  // Reset fase e precarica narrazione ad ogni cambio step
  useEffect(() => {
    setPhase('navigate')
    setNarration(null)
    setShowMap(false)
    setMusicDismissed(false)
    if (!step?.work) return

    setLoading(true)
    aiApi
      .generateNarration(step.work.id, step.emotion_name ?? dominantEmotion?.name, language ?? 'it')
      .then(({ data }) => {
        if (data.parsed) {
          setNarration(data.parsed)
          setIsFallback(data.is_fallback)
        } else {
          setNarration(buildFallbackNarration())
          setIsFallback(true)
        }
      })
      .catch(() => {
        setNarration(buildFallbackNarration())
        setIsFallback(true)
      })
      .finally(() => setLoading(false))
  }, [stepIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const buildFallbackNarration = (): AiNarration => ({
    title: step?.work?.title ?? 'Opera',
    intro: step?.detail?.description ?? 'Osserva questa opera con attenzione.',
    observation_detail: step?.detail?.observation_prompt ?? '',
    guide_question: step?.question ?? '',
    gesture: 'Fai un respiro profondo e lascia che lo sguardo si posi sull\'opera.',
    audio_text: step?.detail?.audio_transcription ?? '',
  })

  const handleNext = async () => {
    if (!token) return
    await soloApi.stepDone(token, stepIndex).catch(() => {})
    advanceStep()
    if (isLastStep) navigate('/solo/feedback')
    else navigate(`/solo/work/${stepIndex + 1}`)
  }

  if (!path || !step) {
    navigate('/solo/path')
    return null
  }

  const ttsText = (() => {
    if (!narration) return step.detail?.audio_transcription || ''
    const base = narration.audio_text ||
      [narration.intro, narration.observation_detail].filter(Boolean).join('\n\n')
    return [base, narration.guide_question, narration.gesture]
      .filter(Boolean)
      .join('\n\n') || narration.title || ''
  })()

  // ── HEADER comune ─────────────────────────────────────────
  const header = (
    <div className="flex items-center justify-between p-4 pt-safe flex-shrink-0">
      <div className="flex gap-1.5">
        {path.steps.map((_, i) => (
          <div
            key={i}
            className="h-1 w-6 rounded-full transition-colors"
            style={{ backgroundColor: i <= stepIndex ? '#0B6B6B' : '#E8DFD2' }}
          />
        ))}
      </div>
      <button
        onClick={() => setShowMap(!showMap)}
        className="p-2 rounded-lg bg-sentimi-sabbia/60 hover:bg-sentimi-sabbia transition-colors"
        title="Mappa percorso"
      >
        <Map size={18} className={showMap ? 'text-sentimi-teal' : 'text-sentimi-muted'} />
      </button>
    </div>
  )

  // ── UNICO RETURN — MusicPlayer sempre montato tra le fasi ────
  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col pb-28">
      {header}

      {showMap && (
        <div className="mx-4 mb-2 sentimi-card animate-fade-in">
          <MapDisplay
            steps={path.steps}
            currentIndex={stepIndex}
            onStepClick={(i) => navigate(`/solo/work/${i}`)}
          />
        </div>
      )}

      {/* ── FASE 1: NAVIGAZIONE ── */}
      {phase === 'navigate' && (
        <div className="flex-1 flex flex-col gap-6 p-6 max-w-lg mx-auto w-full animate-fade-in">

          <div className="text-center">
            <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-1 font-body">
              Tappa {stepIndex + 1} / {path.steps.length}
            </p>
            <h1 className="font-sans font-bold text-2xl text-sentimi-deep mb-1">
              {step.work?.title}
            </h1>
            {step.work?.author && (
              <p className="text-sentimi-muted text-sm font-body">
                {step.work.author}
                {step.work.period ? ` — ${step.work.period}` : ''}
              </p>
            )}
          </div>

          <div className="sentimi-card space-y-4">
            <div className="flex items-center gap-2 text-sentimi-teal text-xs uppercase tracking-widest font-body font-bold">
              <Navigation size={14} />
              <span>Come trovare l'opera</span>
            </div>
            {step.work?.room_name && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sentimi-teal/10 flex items-center justify-center flex-shrink-0">
                  <MapPin size={16} className="text-sentimi-teal" />
                </div>
                <div>
                  <p className="text-sentimi-deep font-sans font-semibold">{step.work.room_name}</p>
                  {step.work.room_floor !== undefined && step.work.room_floor !== null && (
                    <p className="text-sentimi-muted text-xs mt-0.5 font-body">
                      {typeof step.work.room_floor === 'number'
                        ? `Piano ${step.work.room_floor === 0 ? 'terra' : step.work.room_floor}`
                        : step.work.room_floor}
                    </p>
                  )}
                </div>
              </div>
            )}
            {step.instruction && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sentimi-sabbia flex items-center justify-center flex-shrink-0">
                  <ArrowRight size={16} className="text-sentimi-deep" />
                </div>
                <p className="text-sentimi-deep/80 text-sm leading-relaxed pt-2 font-body">
                  {step.instruction}
                </p>
              </div>
            )}
          </div>

          {loading && (
            <p className="text-xs text-sentimi-muted text-center font-body px-1">
              La narrazione si prepara — ascolta qualcosa nel frattempo
            </p>
          )}

          {!loading && narration?.gesture && (
            <div className="sentimi-card bg-sentimi-sabbia/40 text-center px-6 py-4">
              <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-2 font-body">Prima di iniziare</p>
              <p className="text-sentimi-deep/75 text-sm italic font-body">{narration.gesture}</p>
            </div>
          )}

          {step.work?.image_path && (
            <div className="rounded-2xl overflow-hidden bg-black/40 flex-shrink-0">
              <img src={step.work.image_path} alt={step.work.title} className="w-full object-contain max-h-64" />
            </div>
          )}

          <div className="mt-auto pb-4">
            <button
              onClick={() => setPhase('view')}
              className="w-full sentimi-btn-accent flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={18} />
              Ho trovato l'opera
              {loading && <span className="w-2 h-2 rounded-full bg-white/50 animate-pulse ml-1" />}
            </button>
            <p className="text-center text-sentimi-muted text-xs mt-3 font-body">
              {loading ? 'La narrazione si prepara mentre cammini…' : "Premi quando sei davanti all'opera"}
            </p>
          </div>
        </div>
      )}

      {/* ── FASE 2: VISIONE E NARRAZIONE ── */}
      {phase === 'view' && (
        <>
        {step.work?.image_path && (
          <div className="overflow-hidden bg-black/40 flex-shrink-0">
            <img
              src={step.work.image_path}
              alt={step.work.title}
              className="w-full object-contain max-h-72"
            />
          </div>
        )}

        <div
          key={`view-${stepIndex}`}
          className="flex-1 flex flex-col gap-5 p-6 max-w-lg mx-auto w-full animate-fade-in"
        >
        {/* Titolo */}
        <div>
          <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-1 font-body">
            Tappa {stepIndex + 1} / {path.steps.length}
          </p>
          <h1 className="font-sans font-bold text-2xl text-sentimi-deep">{step.work?.title}</h1>
          {step.work?.author && (
            <p className="text-sentimi-muted text-sm font-body">
              {step.work.author}
              {step.work.period ? ` — ${step.work.period}` : ''}
            </p>
          )}
          {step.work?.room_name && (
            <p className="text-sentimi-muted/70 text-xs mt-0.5 flex items-center gap-1 font-body">
              <MapPin size={10} />
              {step.work.room_name}
            </p>
          )}
        </div>

        {/* Narrazione */}
        {loading ? (
          <LoadingSpinner message="Preparando la narrazione..." />
        ) : narration ? (
          <>
            <NarrationCard narration={narration} isFallback={isFallback} />

            <div className="sentimi-card">
              <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-3 font-body">
                Ascolta
              </p>
              <TTSPlayer audioUrl={narration.audio_url} text={ttsText} lang={BCP47[language] ?? "it-IT"} />
            </div>
          </>
        ) : null}

        {/* Stimolo sensoriale */}
        {step.sensory_trigger?.item && (
          <div className="sentimi-card" style={{ borderColor: '#C6A16530' }}>
            {(() => {
              const trigger = step.sensory_trigger!
              const item = trigger.item!
              const Icon = TRIGGER_ICONS[item.type] ?? Zap
              return (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-xl bg-sentimi-oro/10 flex items-center justify-center flex-shrink-0">
                      <Icon size={18} className="text-sentimi-oro" />
                    </div>
                    <div>
                      <p className="text-sentimi-deep text-sm font-sans font-semibold">{item.name}</p>
                      <p className="text-sentimi-oro text-xs font-body">
                        {TRIGGER_LABELS[trigger.trigger_mode] ?? trigger.trigger_mode}
                      </p>
                    </div>
                  </div>
                  {item.description && (
                    <p className="text-sentimi-muted text-xs leading-relaxed font-body">
                      {item.description}
                    </p>
                  )}
                  {item.safety_notes && (
                    <p className="text-xs text-sentimi-oro/80 mt-2 border-t border-sentimi-sabbia pt-2 font-body">
                      ⚠ {item.safety_notes}
                    </p>
                  )}
                </>
              )
            })()}
          </div>
        )}

        {/* Navigazione */}
        <div className="mt-auto pb-4">
          <button
            onClick={handleNext}
            className={clsx(
              'w-full flex items-center justify-center gap-2',
              isLastStep ? 'sentimi-btn-accent' : 'sentimi-btn-primary',
            )}
          >
            {isLastStep ? (
              <>
                <Flag size={18} /> Concludi la visita
              </>
            ) : (
              <>
                Prossima tappa <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
        </div>
        </>
      )}

      {/* Player musicale fisso — persiste in entrambe le fasi */}
      {currentTrack && !musicDismissed && (
        <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 pt-2 bg-gradient-to-t from-sentimi-bg via-sentimi-bg/95 to-transparent">
          <div className="max-w-lg mx-auto">
            <MusicPlayer track={currentTrack} onDismiss={() => setMusicDismissed(true)} onTrackError={handleTrackError} />
          </div>
        </div>
      )}
    </div>
  )
}
