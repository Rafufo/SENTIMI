import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { liveApi, aiApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/sessionStore'
import QRGenerator from '@/components/QRGenerator'
import LoadingSpinner from '@/components/LoadingSpinner'
import NarrationCard from '@/components/NarrationCard'
import type { LiveAggregate, AiNarration, PathStep } from '@/types'
import SessionTimer from '@/components/SessionTimer'
import {
  Users, Play, ChevronRight, XCircle, BarChart2,
  Zap, RefreshCw, Wind, Coffee, Volume2, StickyNote,
  Plus, MapPin, Clock, Download,
} from 'lucide-react'
import clsx from 'clsx'
import api from '@/api/client'

type Phase = 'form' | 'ready' | 'active' | 'closed'

const GROUP_VARIANTS = [
  { id: 'agitato',    label: 'Gruppo agitato',     icon: Zap,       color: '#C0392B', hint: 'Rallenta il ritmo, proponi pausa silenziosa' },
  { id: 'stanco',     label: 'Gruppo stanco',      icon: Wind,      color: '#8E44AD', hint: 'Scegli un\'opera seduta, riduci le domande' },
  { id: 'silenzioso', label: 'Gruppo silenzioso',  icon: StickyNote,color: '#6B8FA0', hint: 'Usa gesti invece di domande dirette' },
  { id: 'partecipe',  label: 'Gruppo partecipe',   icon: Users,     color: '#27AE60', hint: 'Amplia la narrazione, aggiungi dettagli' },
  { id: 'ritardo',    label: 'Gruppo in ritardo',  icon: Clock,     color: '#F5A623', hint: 'Salta le tappe opzionali, punta al nucleo' },
]

export default function GuideDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [phase, setPhase] = useState<Phase>('form')
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [accessCode, setAccessCode] = useState('')
  const [sessionTitle, setSessionTitle] = useState('')
  const [aggregate, setAggregate] = useState<LiveAggregate | null>(null)
  const [currentStep, setCurrentStep] = useState<PathStep | null>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [allSteps, setAllSteps] = useState<PathStep[]>([])
  const [narration, setNarration] = useState<AiNarration | null>(null)
  const [narrationFallback, setNarrationFallback] = useState(false)
  const [loadingNarration, setLoadingNarration] = useState(false)
  const [guideNote, setGuideNote] = useState('')
  const [variant, setVariant] = useState<string | null>(null)
  const [sensoryItems, setSensoryItems] = useState<{ id: number; name: string; type: string; safety_notes?: string }[]>([])
  const [triggeredItems, setTriggeredItems] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(false)
  const [startedAt, setStartedAt] = useState<string | null>(null)

  // Form
  const [title, setTitle] = useState('')
  const [placeId] = useState(user?.place_id ?? 1)
  const [duration, setDuration] = useState(60)

  const joinUrl = accessCode ? `${window.location.origin}/live/join/${accessCode}` : ''

  const refreshAggregate = useCallback(async () => {
    if (!sessionId) return
    try {
      const { data } = await liveApi.getAggregate(sessionId)
      setAggregate(data)
    } catch {}
  }, [sessionId])

  useEffect(() => {
    if (phase !== 'active') return
    refreshAggregate()
    const interval = setInterval(refreshAggregate, 8_000)
    return () => clearInterval(interval)
  }, [phase, refreshAggregate])

  const generateNarrationForStep = async (step: PathStep) => {
    if (!step.work) return
    setLoadingNarration(true)
    try {
      const emotion = aggregate?.dominant_emotion?.name
      const { data } = await aiApi.generateNarration(step.work.id, emotion, 'it', sessionId ?? undefined)
      if (data.parsed) { setNarration(data.parsed); setNarrationFallback(data.is_fallback) }
    } catch {
      setNarration(null)
    } finally {
      setLoadingNarration(false)
    }
  }

  const handleCreate = async () => {
    setLoading(true)
    try {
      const { data } = await liveApi.createSession(placeId, title, duration)
      const sess = await liveApi.getSession(data.access_code)
      setSessionId(data.session_id)
      setAccessCode(data.access_code)
      setSessionTitle(data.title)
      setAllSteps(sess.data.path?.steps ?? [])
      setPhase('ready')
    } catch { alert('Impossibile creare la sessione.') }
    finally { setLoading(false) }
  }

  const handleStart = async () => {
    if (!sessionId) return
    setLoading(true)
    await liveApi.start(sessionId)
    setStartedAt(new Date().toISOString())
    const firstStep = allSteps[0] ?? null
    setCurrentStep(firstStep)
    setStepIndex(0)
    if (firstStep) await generateNarrationForStep(firstStep)

    // Carica stimoli sensoriali del luogo
    try {
      const res = await api.get('/admin/sensory-items', { params: { place_id: placeId, is_active: 1 } })
      setSensoryItems(res.data?.data ?? res.data ?? [])
    } catch {}

    setPhase('active')
    setLoading(false)
  }

  const handleNextStep = async () => {
    if (!sessionId) return
    const nextIdx = stepIndex + 1
    await liveApi.nextStep(sessionId)
    const nextStep = allSteps[nextIdx] ?? null
    setCurrentStep(nextStep)
    setStepIndex(nextIdx)
    setNarration(null)
    setGuideNote('')
    if (nextStep) await generateNarrationForStep(nextStep)
  }

  const handleTrigger = async (item: { id: number; name: string; type: string; safety_notes?: string }) => {
    setTriggeredItems((s) => new Set(s).add(item.id))
    // Per MVP 2: notifica visiva con safety_notes se presenti
    if (item.safety_notes) {
      alert(`Attivazione: ${item.name}\n\nNote di sicurezza: ${item.safety_notes}`)
    }
  }

  const handleClose = async () => {
    if (!sessionId || !confirm('Chiudere la sessione?')) return
    await liveApi.close(sessionId)
    setPhase('closed')
  }

  if (!user) { navigate('/login'); return null }

  return (
    <div className="min-h-screen bg-sentimi-gradient flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-safe-4">
        <div>
          <h1 className="font-serif text-xl text-sentimi-light">Dashboard Guida</h1>
          <p className="text-sentimi-muted text-xs">{user.name} · {user.place_id ? `Luogo #${user.place_id}` : 'Luogo non assegnato'}</p>
        </div>
        {phase !== 'form' && (
          <span className={clsx('px-2 py-1 rounded-full text-xs',
            phase === 'active' ? 'bg-green-500/20 text-green-400' :
            phase === 'ready' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/10 text-sentimi-muted'
          )}>
            {phase === 'active' ? '● Sessione attiva' : phase === 'ready' ? '● In attesa' : '● Chiusa'}
          </span>
        )}
      </div>

      {/* FORM */}
      {phase === 'form' && (
        <div className="sentimi-card space-y-4 animate-slide-up">
          <div className="flex items-center gap-2">
            <Plus size={18} className="text-sentimi-accent" />
            <h2 className="font-serif text-sentimi-light">Nuova sessione guidata</h2>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titolo sessione"
            className="sentimi-input"
          />
          <div className="flex gap-2">
            {[30, 45, 60, 90].map((d) => (
              <button key={d} onClick={() => setDuration(d)}
                className={clsx('flex-1 py-2 rounded-xl text-sm border transition-all',
                  duration === d ? 'bg-sentimi-accent text-white border-sentimi-accent' : 'border-white/10 text-sentimi-muted')}>
                {d}'
              </button>
            ))}
          </div>
          {loading ? <LoadingSpinner /> : (
            <button onClick={handleCreate} disabled={!title.trim()} className="sentimi-btn-primary w-full disabled:opacity-40">
              Crea sessione
            </button>
          )}
        </div>
      )}

      {/* READY */}
      {phase === 'ready' && (
        <div className="space-y-4 animate-slide-up">
          <div className="sentimi-card flex flex-col items-center gap-4">
            <p className="font-serif text-xl text-sentimi-light">{sessionTitle}</p>
            <p className="text-sentimi-muted text-sm text-center">I partecipanti scannerizzano questo QR code per unirsi.</p>
            <QRGenerator value={joinUrl} size={180} showCopyCode code={accessCode} label="Scannerizza per entrare" />
          </div>
          {loading ? <LoadingSpinner /> : (
            <button onClick={handleStart} className="sentimi-btn-primary w-full flex items-center justify-center gap-2">
              <Play size={18} /> Avvia sessione
            </button>
          )}
        </div>
      )}

      {/* ACTIVE */}
      {phase === 'active' && (
        <div className="space-y-4 animate-slide-up">

          {/* Timer */}
          <SessionTimer
            durationMinutes={duration}
            startedAt={startedAt}
            running
          />

          {/* Aggregato emotivo */}
          {aggregate && (
            <div className="sentimi-card">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-sentimi-accent" />
                  <span className="text-sentimi-light text-sm">{aggregate.participant_count} partecipanti</span>
                </div>
                <button onClick={refreshAggregate} className="text-sentimi-muted text-xs hover:text-sentimi-light">↻</button>
              </div>
              {aggregate.dominant_emotion && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: aggregate.dominant_emotion.color ?? '#e94560' }} />
                  <span className="font-serif text-sentimi-light capitalize">{aggregate.dominant_emotion.name}</span>
                  {aggregate.dominant_emotion.safe_copy && (
                    <span className="text-sentimi-muted text-xs italic hidden sm:inline"> — {aggregate.dominant_emotion.safe_copy}</span>
                  )}
                </div>
              )}
              {aggregate.aggregate && (
                <div className="mt-3 space-y-1.5">
                  {Object.entries(aggregate.aggregate).map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2 text-xs">
                      <span className="text-sentimi-muted w-20 truncate capitalize">{k}</span>
                      <div className="flex-1 h-1 bg-white/10 rounded-full">
                        <div className="h-full bg-sentimi-accent/60 rounded-full" style={{ width: `${(v / 5) * 100}%` }} />
                      </div>
                      <span className="text-sentimi-muted w-6 text-right">{v.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Varianti di regia */}
          <div className="sentimi-card">
            <h3 className="text-sentimi-muted text-xs uppercase tracking-widest mb-2">Regia situazionale</h3>
            <div className="flex flex-wrap gap-2">
              {GROUP_VARIANTS.map((v) => (
                <button key={v.id} onClick={() => setVariant(variant === v.id ? null : v.id)}
                  title={v.hint}
                  className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all',
                    variant === v.id ? 'text-white border-transparent' : 'border-white/10 text-sentimi-muted hover:border-white/30'
                  )}
                  style={variant === v.id ? { backgroundColor: v.color } : {}}>
                  <v.icon size={12} />
                  {v.label}
                </button>
              ))}
            </div>
            {variant && (
              <p className="mt-2 text-xs text-sentimi-muted italic animate-fade-in">
                💡 {GROUP_VARIANTS.find((v) => v.id === variant)?.hint}
              </p>
            )}
          </div>

          {/* Tappa corrente + narrazione */}
          {currentStep ? (
            <div className="sentimi-card space-y-3">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-sentimi-accent" />
                <span className="text-sentimi-muted text-xs uppercase tracking-widest">
                  Tappa {stepIndex + 1} / {allSteps.length}
                </span>
              </div>
              {currentStep.work && (
                <h2 className="font-serif text-xl text-sentimi-light">{currentStep.work.title}</h2>
              )}
              {currentStep.instruction && (
                <p className="text-sentimi-muted text-sm italic">{currentStep.instruction}</p>
              )}

              {loadingNarration ? (
                <LoadingSpinner message="Generando narrazione..." />
              ) : narration ? (
                <>
                  <NarrationCard narration={narration} isFallback={narrationFallback} />
                  <button onClick={() => generateNarrationForStep(currentStep)}
                    className="flex items-center gap-1.5 text-xs text-sentimi-muted hover:text-sentimi-accent transition-colors">
                    <RefreshCw size={12} /> Rigenera narrazione (RAG)
                  </button>
                </>
              ) : null}

              {/* Nota curatoriale */}
              <div className="space-y-1.5">
                <p className="text-sentimi-muted text-xs uppercase tracking-widest flex items-center gap-1">
                  <StickyNote size={12} /> Nota curatoriale (privata)
                </p>
                <textarea
                  value={guideNote}
                  onChange={(e) => setGuideNote(e.target.value)}
                  placeholder="Aggiungi un'osservazione su questo gruppo..."
                  rows={2}
                  className="sentimi-input resize-none text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="sentimi-card text-center py-6">
              <p className="text-sentimi-muted text-sm">Nessun percorso assegnato. Usa i controlli per gestire la sessione.</p>
            </div>
          )}

          {/* Trigger sensoriali */}
          {sensoryItems.length > 0 && (
            <div className="sentimi-card">
              <h3 className="text-sentimi-muted text-xs uppercase tracking-widest mb-3">Trigger sensoriali</h3>
              <div className="grid grid-cols-2 gap-2">
                {sensoryItems.map((item) => {
                  const isTriggered = triggeredItems.has(item.id)
                  const icons: Record<string, typeof Coffee> = { tea: Coffee, scent: Wind, audio: Volume2 }
                  const Icon = icons[item.type] ?? Zap
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTrigger(item)}
                      disabled={isTriggered}
                      className={clsx(
                        'flex items-center gap-2 p-3 rounded-xl border text-sm transition-all',
                        isTriggered
                          ? 'border-green-500/30 bg-green-500/10 text-green-400'
                          : 'border-white/10 text-sentimi-muted hover:border-sentimi-accent/30 hover:text-sentimi-light'
                      )}
                    >
                      <Icon size={14} />
                      <span className="truncate">{item.name}</span>
                      {isTriggered && <span className="ml-auto text-xs">✓</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-2">
            {stepIndex < allSteps.length - 1 ? (
              <button onClick={handleNextStep} className="sentimi-btn-primary flex-1 flex items-center justify-center gap-2">
                <ChevronRight size={16} /> Prossima tappa
              </button>
            ) : (
              <button onClick={handleClose} className="sentimi-btn-primary flex-1">Concludi sessione</button>
            )}
            <button onClick={handleClose} className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors">
              <XCircle size={20} />
            </button>
          </div>
        </div>
      )}

      {/* CLOSED */}
      {phase === 'closed' && sessionId && (
        <SessionReport sessionId={sessionId} onRestart={() => { setPhase('form'); setSessionId(null) }} />
      )}
    </div>
  )
}

function SessionReport({ sessionId, onRestart }: { sessionId: number; onRestart: () => void }) {
  const [report, setReport] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    liveApi.getReport(sessionId)
      .then(({ data }) => setReport(data))
      .catch(() => setReport(null))
      .finally(() => setLoading(false))
  }, [sessionId])

  const handleDownload = () => {
    if (!report) return
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `sentimi-report-sessione-${sessionId}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <LoadingSpinner message="Generando report anonimo..." />

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="sentimi-card">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 size={18} className="text-sentimi-accent" />
          <h2 className="font-serif text-xl text-sentimi-light">Report anonimo</h2>
        </div>

        {report ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-sentimi-muted text-xs mb-1">Partecipanti</p>
                <p className="font-serif text-2xl text-sentimi-light">{report.participant_count as number}</p>
              </div>
              {(report.dominant_emotion as { name: string; safe_copy?: string }) && (
                <div className="bg-white/5 rounded-xl p-3">
                  <p className="text-sentimi-muted text-xs mb-1">Emozione dominante</p>
                  <p className="font-serif text-sentimi-light capitalize">{(report.dominant_emotion as { name: string }).name}</p>
                </div>
              )}
            </div>

            {!!report.emotion_distribution && (
              <div>
                <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-2">Distribuzione emotiva del gruppo</p>
                {Object.entries(report.emotion_distribution as Record<string, { count: number; avg_intensity: number }>).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-3 text-sm mb-2">
                    <span className="text-sentimi-muted w-24 truncate capitalize">{k}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full">
                      <div className="h-full bg-sentimi-accent/60 rounded-full" style={{ width: `${(v.avg_intensity / 5) * 100}%` }} />
                    </div>
                    <span className="text-sentimi-muted text-xs">{v.count} risposte, media {v.avg_intensity}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-sentimi-muted text-xs italic border-t border-white/5 pt-3">
              I dati sono aggregati e anonimi. Nessun partecipante è identificabile nominalmente.
            </p>
          </div>
        ) : (
          <p className="text-sentimi-muted text-sm">Nessun dato disponibile.</p>
        )}
      </div>

      {report && (
        <button
          onClick={handleDownload}
          className="sentimi-btn-secondary w-full flex items-center justify-center gap-2"
        >
          <Download size={16} />
          Scarica report (JSON anonimo)
        </button>
      )}

      <button onClick={onRestart} className="sentimi-btn-primary w-full">Nuova sessione</button>
    </div>
  )
}
