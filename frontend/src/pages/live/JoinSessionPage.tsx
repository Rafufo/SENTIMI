import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import { liveApi } from '@/api/endpoints'
import { useLiveParticipantStore } from '@/store/sessionStore'
import SentimiLogo from '@/components/SentimiLogo'
import LoadingSpinner from '@/components/LoadingSpinner'
import EmotionSlider from '@/components/EmotionSlider'
import NarrationCard from '@/components/NarrationCard'
import type { ParticipantSession, QuestionnaireAnswer } from '@/types'

const QUESTIONS = [
  {
    text: 'Come vorresti vivere questa visita?',
    options: [
      { value: 'quiete', label: 'Con calma', color: '#6B8FA0' },
      { value: 'meraviglia', label: 'Lasciandomi sorprendere', color: '#F5A623' },
      { value: 'curiosità', label: 'Cercando dettagli', color: '#2980B9' },
    ],
  },
  {
    text: 'Cosa vorresti portarti via?',
    options: [
      { value: 'apertura', label: 'Un’altra prospettiva', color: '#27AE60' },
      { value: 'quiete', label: 'Un momento di quiete', color: '#6B8FA0' },
      { value: 'curiosità', label: 'Una nuova domanda', color: '#2980B9' },
    ],
  },
]

export default function JoinSessionPage() {
  const { code = '' } = useParams<{ code: string }>()
  const accessCode = code.trim().toUpperCase()
  return <ParticipantVisit key={accessCode} code={accessCode} />
}

function ParticipantVisit({ code }: { code: string }) {
  const { join, markAnswered, sessionCode, participantToken, hasAnswered, resetLive } = useLiveParticipantStore()
  const token = sessionCode === code ? participantToken ?? undefined : undefined
  const [session, setSession] = useState<ParticipantSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [connection, setConnection] = useState('')
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState<QuestionnaireAnswer[]>([])
  const [value, setValue] = useState<string>()
  const [intensity, setIntensity] = useState(3)
  const question = QUESTIONS[answers.length]

  useEffect(() => {
    let cancelled = false
    let timer: number | undefined
    const refresh = async () => {
      try {
        const { data } = await liveApi.getSession(code, token)
        if (cancelled) return
        setSession(data)
        setConnection('')
        if (data.status === 'closed') return
      } catch (failure) {
        if (cancelled) return
        if (axios.isAxiosError(failure) && failure.response?.status === 404) {
          if (token) {
            resetLive()
            setAnswers([])
            return
          }
          setSession(null)
          setConnection('Visita non trovata. Verifica il codice con chi conduce la visita.')
          return
        }
        setConnection('Connessione assente. Sto riprovando…')
      } finally {
        if (!cancelled) setLoading(false)
      }
      if (!cancelled) timer = window.setTimeout(refresh, 5000)
    }
    void refresh()
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [code, token, resetLive])

  const enter = async () => {
    setBusy(true)
    setError('')
    try {
      const { data } = await liveApi.join(code)
      join(data.session_id, code, data.session_title, data.participant_token)
    } catch {
      setError('Impossibile unirsi alla visita. Verifica il codice e riprova.')
    } finally {
      setBusy(false)
    }
  }

  const answer = async () => {
    if (!value || !token) return
    const updated = [...answers, { question_id: answers.length + 1, emotion_tag: value, answer_value: value, intensity }]
    if (updated.length < QUESTIONS.length) {
      setAnswers(updated)
      setValue(undefined)
      setIntensity(3)
      return
    }
    setBusy(true)
    setError('')
    try {
      await liveApi.sendAnswers(code, token, updated)
      markAnswered()
    } catch {
      setError('Le risposte non sono state salvate. Riprova oppure prosegui senza rispondere.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingSpinner message="Connessione alla visita…" />

  return (
    <main className="min-h-screen bg-sentimi-gradient flex flex-col items-center justify-center p-6 gap-6">
      <SentimiLogo size="sm" />
      <section className="sentimi-card max-w-sm w-full space-y-4 text-sentimi-light">
        <h1 className="font-serif text-xl">{session?.title ?? 'Visita di gruppo'}</h1>
        {session && <p className="text-sm text-sentimi-muted">{session.place.name} · Codice {code}</p>}
        {connection && <p role="status" className="text-sm text-sentimi-muted">{connection}</p>}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}

        {session?.status === 'closed' && <p>La visita è conclusa. Grazie per aver partecipato.</p>}
        {session && session.status !== 'closed' && !token && (
          <button className="sentimi-btn-primary w-full" disabled={busy} onClick={enter}>
            {busy ? 'Connessione…' : 'Unisciti alla visita'}
          </button>
        )}
        {session && session.status !== 'closed' && token && !hasAnswered && (
          <>
            <p className="text-sm text-sentimi-muted">Le due domande sono facoltative. Le risposte contribuiscono al riepilogo del gruppo.</p>
            <EmotionSlider question={question.text} options={question.options}
              value={value} intensity={intensity} onChange={(v, n) => { setValue(v); setIntensity(n) }} />
            <button className="sentimi-btn-primary w-full disabled:opacity-40" disabled={busy || !value} onClick={answer}>
              {busy ? 'Salvataggio…' : answers.length ? 'Invia le risposte' : 'Avanti'}
            </button>
            <button className="sentimi-btn-secondary w-full" disabled={busy} onClick={() => { setError(''); markAnswered() }}>
              Prosegui senza rispondere
            </button>
          </>
        )}
        {session?.status === 'draft' && token && hasAnswered && <p role="status">In attesa che inizi la visita.</p>}
        {session?.status === 'active' && token && hasAnswered && (
          <div className="space-y-2" aria-live="polite">
            {session.current_step ? (
              <>
                <p className="text-sm text-sentimi-muted">Tappa {(session.current_step_index ?? 0) + 1} di {session.step_count}</p>
                <h2 className="font-serif text-lg">{session.current_step.work?.title ?? 'Sosta di osservazione'}</h2>
                {session.current_step.work?.room_name && <p>{session.current_step.work.room_name}</p>}
                {session.current_step.question && <p>{session.current_step.question}</p>}
                {session.current_step.narration && <details>
                  <summary className="cursor-pointer">Leggi la narrazione</summary>
                  <NarrationCard narration={session.current_step.narration} />
                </details>}
              </>
            ) : <p>La visita è iniziata. Segui chi conduce il gruppo.</p>}
          </div>
        )}
        <Link to="/" className="block text-center text-sm text-sentimi-muted">Torna alla home</Link>
      </section>
    </main>
  )
}
