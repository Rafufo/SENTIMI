import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { liveApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/sessionStore'
import QRGenerator from '@/components/QRGenerator'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { LiveSession, LiveAggregate } from '@/types'
import SessionTimer from '@/components/SessionTimer'
import { Users, Play, ChevronRight, XCircle, BarChart2, Plus } from 'lucide-react'
import clsx from 'clsx'

type Phase = 'form' | 'ready' | 'active' | 'closed'

export default function LeaderDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [phase, setPhase] = useState<Phase>('form')
  const [session, setSession] = useState<LiveSession | null>(null)
  const [aggregate, setAggregate] = useState<LiveAggregate | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [title, setTitle] = useState('')
  const [placeId] = useState(1)
  const [duration, setDuration] = useState(60)

  const joinUrl = session
    ? `${window.location.origin}/live/join/${session.access_code}`
    : ''

  const refreshAggregate = useCallback(async () => {
    if (!session?.id) return
    const { data } = await liveApi.getAggregate(session.id)
    setAggregate(data)
  }, [session?.id])

  useEffect(() => {
    if (phase !== 'active') return
    refreshAggregate()
    const interval = setInterval(refreshAggregate, 10_000)
    return () => clearInterval(interval)
  }, [phase, refreshAggregate])

  const handleCreate = async () => {
    if (!title.trim()) return
    setLoading(true)
    setError(null)
    try {
      const { data } = await liveApi.createSession(placeId, title, duration)
      const sessionData = await liveApi.getSession(data.access_code)
      setSession(sessionData.data)
      setPhase('ready')
    } catch {
      setError('Impossibile creare la sessione.')
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async () => {
    if (!session) return
    setLoading(true)
    try {
      await liveApi.start(session.id)
      setPhase('active')
    } finally {
      setLoading(false)
    }
  }

  const handleNextStep = async () => {
    if (!session) return
    await liveApi.nextStep(session.id)
    await refreshAggregate()
  }

  const handleClose = async () => {
    if (!session) return
    if (!confirm('Chiudere la sessione?')) return
    await liveApi.close(session.id)
    setPhase('closed')
  }

  if (!user) { navigate('/login'); return null }

  return (
    <div className="min-h-screen bg-sentimi-gradient flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-safe-4">
        <div>
          <h1 className="font-serif text-xl text-sentimi-light">Dashboard Leader</h1>
          <p className="text-sentimi-muted text-xs">{user.name}</p>
        </div>
        {phase !== 'form' && (
          <span className={clsx(
            'px-2 py-1 rounded-full text-xs font-sans',
            phase === 'active' && 'bg-green-500/20 text-green-400',
            phase === 'ready' && 'bg-yellow-500/20 text-yellow-400',
            phase === 'closed' && 'bg-white/10 text-sentimi-muted',
          )}>
            {phase === 'active' ? '● Attiva' : phase === 'ready' ? '● Pronta' : '● Chiusa'}
          </span>
        )}
      </div>

      {/* FASE: Form */}
      {phase === 'form' && (
        <div className="sentimi-card space-y-4 animate-slide-up">
          <div className="flex items-center gap-2">
            <Plus size={18} className="text-sentimi-accent" />
            <h2 className="font-serif text-sentimi-light">Nuova sessione</h2>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Titolo della sessione"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sentimi-input"
            />
            <div className="flex gap-2">
              {[30, 45, 60, 90].map((d) => (
                <button key={d} onClick={() => setDuration(d)}
                  className={clsx('flex-1 py-2 rounded-xl text-sm border transition-all',
                    duration === d ? 'bg-sentimi-accent text-white border-sentimi-accent' : 'border-white/10 text-sentimi-muted'
                  )}>
                  {d}'
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          {loading ? <LoadingSpinner /> : (
            <button onClick={handleCreate} disabled={!title.trim()} className="sentimi-btn-primary w-full disabled:opacity-40">
              Crea sessione
            </button>
          )}
        </div>
      )}

      {/* FASE: Ready — mostra QR */}
      {phase === 'ready' && session && (
        <div className="space-y-4 animate-slide-up">
          <div className="sentimi-card flex flex-col items-center gap-4">
            <p className="text-sentimi-muted text-sm text-center">
              Condividi questo QR con i partecipanti per farli entrare.
            </p>
            <QRGenerator
              value={joinUrl}
              size={200}
              showCopyCode
              code={session.access_code}
              label="Scannerizza per entrare"
            />
            <div className="flex items-center gap-2 text-sentimi-muted text-sm">
              <Users size={16} />
              <span>{session.participant_count} partecipanti connessi</span>
            </div>
          </div>

          {loading ? <LoadingSpinner /> : (
            <button onClick={handleStart} className="sentimi-btn-primary w-full flex items-center justify-center gap-2">
              <Play size={18} />
              Avvia la sessione
            </button>
          )}
        </div>
      )}

      {/* FASE: Active — dashboard aggregata */}
      {phase === 'active' && session && (
        <div className="space-y-4 animate-slide-up">
          {/* Timer */}
          <SessionTimer
            durationMinutes={session.duration_minutes}
            startedAt={session.started_at}
            running
          />

          {/* Partecipanti */}
          <div className="sentimi-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-sentimi-accent" />
                <span className="font-serif text-sentimi-light">{aggregate?.participant_count ?? session.participant_count}</span>
                <span className="text-sentimi-muted text-sm">partecipanti</span>
              </div>
              <button onClick={refreshAggregate} className="text-sentimi-muted text-xs hover:text-sentimi-light">
                Aggiorna
              </button>
            </div>
          </div>

          {/* Emozione dominante */}
          {aggregate?.dominant_emotion && (
            <div
              className="sentimi-card border-l-4"
              style={{ borderLeftColor: aggregate.dominant_emotion.color ?? '#e94560' }}
            >
              <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-1">Disposizione emotiva del gruppo</p>
              <p className="font-serif text-xl text-sentimi-light">{aggregate.dominant_emotion.name}</p>
              {aggregate.dominant_emotion.safe_copy && (
                <p className="text-sentimi-muted text-sm italic mt-1">{aggregate.dominant_emotion.safe_copy}</p>
              )}
            </div>
          )}

          {/* Distribuzione emozioni */}
          {aggregate?.aggregate && (
            <div className="sentimi-card">
              <div className="flex items-center gap-2 mb-3">
                <BarChart2 size={16} className="text-sentimi-accent" />
                <h3 className="font-serif text-sentimi-light text-sm">Media aggregata del gruppo</h3>
              </div>
              <div className="space-y-2">
                {Object.entries(aggregate.aggregate).map(([emotion, avg]) => (
                  <div key={emotion} className="flex items-center gap-3">
                    <span className="text-sentimi-muted text-sm w-24 truncate capitalize">{emotion}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sentimi-accent transition-all duration-500"
                        style={{ width: `${(avg / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-sentimi-muted text-xs w-8 text-right">{avg.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-2">
            <button onClick={handleNextStep} className="sentimi-btn-secondary flex-1 flex items-center justify-center gap-2">
              <ChevronRight size={16} />
              Prossima tappa
            </button>
            <button onClick={handleClose} className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors">
              <XCircle size={20} />
            </button>
          </div>
        </div>
      )}

      {/* FASE: Closed */}
      {phase === 'closed' && (
        <div className="sentimi-card text-center space-y-4 animate-slide-up">
          <h2 className="font-serif text-2xl text-sentimi-light">Sessione conclusa</h2>
          <p className="text-sentimi-muted text-sm">Grazie per aver condotto questa sessione con SENTIMI.</p>
          <button onClick={() => { setPhase('form'); setSession(null); setTitle('') }}
            className="sentimi-btn-primary w-full">
            Nuova sessione
          </button>
        </div>
      )}
    </div>
  )
}
