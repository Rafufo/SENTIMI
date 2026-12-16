import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { liveApi } from '@/api/endpoints'
import QRGenerator from '@/components/QRGenerator'
import LoadingSpinner from '@/components/LoadingSpinner'
import SessionTimer from '@/components/SessionTimer'
import NarrationCard from '@/components/NarrationCard'
import type { LiveAggregate, LiveMode, LivePlaceOption, LiveReport, LiveSession } from '@/types'

const GUIDE_ADVICE = [
  ['Il gruppo ha bisogno di calma', 'Riduci le domande e lascia un momento di osservazione silenziosa.'],
  ['Il gruppo vuole confrontarsi', 'Raccogli due osservazioni diverse prima di condividere la lettura dell’opera.'],
  ['Il tempo è poco', 'Dai precedenza alla domanda della tappa e accorcia la restituzione.'],
]

function message(error: unknown, fallback: string) {
  return axios.isAxiosError(error) && typeof error.response?.data?.message === 'string'
    ? error.response.data.message : fallback
}

export default function GuideDashboardPage({ mode = 'guide' }: { mode?: LiveMode }) {
  const [params, setParams] = useSearchParams()
  const resumeId = Number(params.get('session') ?? 0)
  const [options, setOptions] = useState<LivePlaceOption[]>([])
  const [placeId, setPlaceId] = useState(0)
  const [pathId, setPathId] = useState(0)
  const [title, setTitle] = useState('')
  const [session, setSession] = useState<LiveSession | null>(null)
  const [aggregate, setAggregate] = useState<LiveAggregate | null>(null)
  const [report, setReport] = useState<LiveReport | null>(null)
  const [reportFailed, setReportFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [advice, setAdvice] = useState('')
  const [triggerNote, setTriggerNote] = useState('')
  const venue = options.find((p) => p.id === placeId)
  const itinerary = venue?.paths.find((p) => p.id === pathId)

  const choosePlace = (id: number, places = options) => {
    const first = places.find((p) => p.id === id)?.paths.find((path) => path.approved_steps > 0) ?? places.find((p) => p.id === id)?.paths[0]
    setPlaceId(id)
    setPathId(first?.id ?? 0)
    setTitle(first?.title ?? '')
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    if (resumeId) {
      liveApi.getStaffSession(resumeId).then(({ data }) => {
        if (!cancelled) setSession(data)
      }).catch((failure) => {
        if (!cancelled) setError(message(failure, 'Impossibile recuperare la visita.'))
      }).finally(() => { if (!cancelled) setLoading(false) })
    } else {
      liveApi.options(mode).then(({ data }) => {
        if (cancelled) return
        setOptions(data.places)
        choosePlace((data.places.find((place) => place.paths.some((path) => path.approved_steps > 0)) ?? data.places[0])?.id ?? 0, data.places)
      }).catch((failure) => {
        if (!cancelled) setError(message(failure, 'Impossibile caricare i percorsi.'))
      }).finally(() => { if (!cancelled) setLoading(false) })
    }
    return () => { cancelled = true }
  }, [resumeId, mode])

  const id = session?.id
  const status = session?.status
  useEffect(() => {
    if (!id || status === 'closed') return
    let cancelled = false
    const refresh = () => {
      liveApi.getAggregate(id).then(({ data }) => {
        if (!cancelled) setAggregate(data)
      }).catch(() => { if (!cancelled) setAggregate(null) })
      liveApi.getStaffSession(id).then(({ data }) => {
        if (!cancelled) setSession((current) => current && current.status === data.status
          && current.current_step_cursor > data.current_step_cursor ? current : data)
      }).catch(() => {})
    }
    void refresh()
    const timer = window.setInterval(refresh, 8000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [id, status])

  useEffect(() => {
    if (!id || status !== 'closed') return
    let cancelled = false
    liveApi.getReport(id).then(({ data }) => {
      if (!cancelled) setReport(data)
    }).catch(() => { if (!cancelled) setReportFailed(true) })
    return () => { cancelled = true }
  }, [id, status])

  const changeSession = async (action: () => Promise<{ data: LiveSession }>) => {
    setBusy(true)
    setError('')
    try {
      const { data } = await action()
      setSession(data)
      setTriggerNote('')
      if (!resumeId) setParams({ session: String(data.id) }, { replace: true })
    } catch (failure) {
      setError(message(failure, 'Impossibile aggiornare la visita. Riprova.'))
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setSession(null)
    setAggregate(null)
    setReport(null)
    setReportFailed(false)
    setAdvice('')
    setParams({}, { replace: true })
  }

  const trigger = async (triggerId: number) => {
    if (!id) return
    setBusy(true)
    setError('')
    try {
      const { data } = await liveApi.activateTrigger(id, triggerId)
      setTriggerNote([data.item.name, data.instruction_for_guide, data.item.safety_notes].filter(Boolean).join(' · '))
    } catch (failure) {
      setError(message(failure, 'Stimolo non disponibile.'))
    } finally {
      setBusy(false)
    }
  }

  const steps = session?.path?.steps ?? []
  const step = session ? steps[session.current_step_index] : undefined
  const remaining = !!session && session.current_step_index < steps.length - 1
  const joinUrl = session ? window.location.origin + '/live/join/' + session.access_code : ''
  const close = () => {
    if (session && window.confirm('Concludere questa visita?')) {
      void changeSession(() => liveApi.close(session.id))
    }
  }

  return (
    <main className="min-h-screen bg-sentimi-gradient px-4 py-8 text-sentimi-light">
      <div className="mx-auto max-w-xl space-y-4">
        <header className="flex items-center justify-between gap-4">
          <h1 className="font-serif text-2xl">{mode === 'guide' ? 'Regia della guida' : 'Visita di gruppo'}</h1>
          <Link className="text-sm text-sentimi-muted" to="/">Home</Link>
        </header>
        {error && <p role="alert" className="sentimi-card text-red-300">{error}</p>}
        {loading && <LoadingSpinner message="Caricamento della visita…" />}

        {!loading && !session && resumeId > 0 && (
          <button className="sentimi-btn-secondary" onClick={reset}>Torna ai percorsi</button>
        )}

        {!loading && !session && !resumeId && (
          <form className="sentimi-card space-y-4" onSubmit={(event) => {
            event.preventDefault()
            if (itinerary?.approved_steps && title.trim()) void changeSession(() => liveApi.createSession(placeId, title.trim(), pathId, mode))
          }}>
            <label className="block space-y-1">
              <span className="text-sm">Sede</span>
              <select className="sentimi-input" value={placeId} onChange={(e) => choosePlace(Number(e.target.value))} required>
                {!options.length && <option value={0}>Nessuna sede disponibile</option>}
                {options.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-sm">Percorso</span>
              <select className="sentimi-input" value={pathId} onChange={(e) => {
                const selected = venue?.paths.find((p) => p.id === Number(e.target.value))
                setPathId(selected?.id ?? 0)
                setTitle(selected?.title ?? '')
              }} required>
                {!venue?.paths.length && <option value={0}>Nessun percorso disponibile</option>}
                {venue?.paths.map((path) => <option key={path.id} value={path.id}>{path.title} · {path.duration_minutes} min</option>)}
              </select>
            </label>
            {itinerary && <p className="text-sm text-sentimi-muted">{itinerary.approved_steps} tappe approvate su {itinerary.steps_count} · {itinerary.target_direction}</p>}
            {itinerary && !itinerary.approved_steps && <p className="text-sm text-sentimi-muted">
              Il percorso sarà disponibile dopo l’approvazione delle narrazioni italiane da parte di un amministratore.
            </p>}
            <label className="block space-y-1">
              <span className="text-sm">Titolo della visita</span>
              <input className="sentimi-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
            </label>
            <button type="submit" className="sentimi-btn-primary w-full disabled:opacity-40"
              disabled={busy || !itinerary?.approved_steps || !title.trim()}>{busy ? 'Creazione…' : 'Crea visita e QR'}</button>
          </form>
        )}

        {session && session.status !== 'closed' && (
          <section className="sentimi-card space-y-2">
            <h2 className="font-serif text-xl">{session.title}</h2>
            <p className="text-sm text-sentimi-muted">{session.place.name} · {aggregate?.participant_count ?? session.participant_count} partecipanti</p>
            {aggregate?.dominant_emotion && <p className="text-sm">Orientamento dalle risposte · {aggregate.dominant_emotion.name}</p>}
            <details open={session.status === 'draft'}>
              <summary className="cursor-pointer text-sm">QR e codice di accesso</summary>
              <div className="mt-3 flex justify-center">
                <QRGenerator value={joinUrl} size={160} showCopyCode code={session.access_code} label="Inquadra per partecipare" />
              </div>
            </details>
          </section>
        )}

        {session?.status === 'draft' && (
          <>
            <section className="sentimi-card">
              <h2 className="font-serif text-lg">Tappe del percorso</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-sentimi-muted">
                {steps.map((s) => <li key={s.id}>{s.work?.title ?? 'Sosta di osservazione'}</li>)}
              </ol>
            </section>
            <button className="sentimi-btn-primary w-full" disabled={busy} onClick={() => changeSession(() => liveApi.start(session.id))}>
              {busy ? 'Avvio…' : 'Avvia la visita'}
            </button>
            <button className="sentimi-btn-secondary w-full" disabled={busy} onClick={close}>Annulla la visita</button>
          </>
        )}

        {session?.status === 'active' && (
          <>
            <SessionTimer durationMinutes={session.duration_minutes} startedAt={session.started_at} running />
            {step && <section className="sentimi-card space-y-3">
              <p className="text-sm text-sentimi-muted">Tappa {session.current_step_index + 1} di {steps.length}{step.work?.room_name ? ' · ' + step.work.room_name : ''}</p>
              <h2 className="font-serif text-xl">{step.work?.title ?? 'Sosta di osservazione'}</h2>
              {step.instruction && <p>{step.instruction}</p>}
              {step.question && <p className="text-sentimi-muted">{step.question}</p>}
              {step.gesture && <p className="text-sm">{step.gesture}</p>}
              {step.narration && <details>
                <summary className="text-sm cursor-pointer">Testo approvato</summary>
                <NarrationCard narration={step.narration} />
              </details>}
              {mode === 'guide' && step.sensory_trigger_id && (
                <button className="sentimi-btn-secondary" disabled={busy} onClick={() => trigger(step.sensory_trigger_id!)}>Mostra indicazioni sensoriali</button>
              )}
              {triggerNote && <p role="status" className="text-sm">{triggerNote}</p>}
            </section>}
            {mode === 'guide' && <section className="sentimi-card space-y-2">
              <label className="block text-sm" htmlFor="guide-advice">Adatta la conduzione</label>
              <select id="guide-advice" className="sentimi-input" value={advice} onChange={(e) => setAdvice(e.target.value)}>
                <option value="">Scegli una situazione</option>
                {GUIDE_ADVICE.map(([label, hint]) => <option key={label} value={hint}>{label}</option>)}
              </select>
              {advice && <p className="text-sm text-sentimi-muted">{advice}</p>}
            </section>}
            {remaining && <button className="sentimi-btn-primary w-full" disabled={busy}
              onClick={() => changeSession(() => liveApi.nextStep(session.id, session.current_step_cursor))}>
              {busy ? 'Aggiornamento…' : 'Prossima tappa'}
            </button>}
            <button className="sentimi-btn-secondary w-full" disabled={busy} onClick={close}>Concludi la visita</button>
          </>
        )}

        {session?.status === 'closed' && (
          <section className="sentimi-card space-y-3">
            <h2 className="font-serif text-xl">Visita conclusa</h2>
            <p className="text-sm text-sentimi-muted">{report?.participant_count ?? session.participant_count} partecipanti</p>
            {report?.dominant_emotion && <p>Orientamento del gruppo · {report.dominant_emotion.name}</p>}
            {report && Object.entries(report.emotion_distribution).map(([name, value]) => (
              <p className="text-sm" key={name}>{name} · {value.count} risposte · Intensità media {value.avg_intensity}</p>
            ))}
            {report && <a className="sentimi-btn-secondary inline-block" download={'sentimi-visita-' + session.id + '.json'}
              href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2))}>Scarica il report</a>}
            {reportFailed && <p role="alert" className="text-sm text-red-300">Report momentaneamente indisponibile.</p>}
            <button className="sentimi-btn-primary w-full" onClick={reset}>Nuova visita</button>
          </section>
        )}
      </div>
    </main>
  )
}
