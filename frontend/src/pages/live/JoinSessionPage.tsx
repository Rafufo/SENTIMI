import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { liveApi } from '@/api/endpoints'
import { useLiveParticipantStore } from '@/store/sessionStore'
import SentimiLogo from '@/components/SentimiLogo'
import LoadingSpinner from '@/components/LoadingSpinner'
import EmotionSlider from '@/components/EmotionSlider'
import type { QuestionnaireAnswer } from '@/types'
import { Users, ChevronRight, Coffee } from 'lucide-react'
import clsx from 'clsx'

const QUESTIONS = [
  {
    id: 1,
    text: 'Come ti senti in questo momento?',
    options: [
      { value: 'quiete',     label: 'Quiete',     color: '#6B8FA0' },
      { value: 'tensione',   label: 'Tensione',   color: '#C0392B' },
      { value: 'meraviglia', label: 'Meraviglia', color: '#F5A623' },
      { value: 'apertura',   label: 'Apertura',   color: '#27AE60' },
      { value: 'curiosità',  label: 'Curiosità',  color: '#2980B9' },
    ],
  },
  {
    id: 2,
    text: 'Con quale energia partecipi oggi?',
    options: [
      { value: 'quiete',     label: 'Raccolta',   color: '#6B8FA0' },
      { value: 'apertura',   label: 'Leggera',    color: '#27AE60' },
      { value: 'tensione',   label: 'Intensa',    color: '#C0392B' },
      { value: 'malinconia', label: 'Riflessiva', color: '#8E44AD' },
    ],
  },
]

type Phase = 'loading' | 'join' | 'sensory' | 'questionnaire' | 'waiting'

const TEAS = [
  {
    id: 'camomilla',
    name: 'Camomilla',
    description: 'Ricomposizione e quiete',
    color: '#F5A623',
    emotion: 'quiete',
    emoji: '🌼',
  },
  {
    id: 'menta',
    name: 'Menta',
    description: 'Energia e apertura',
    color: '#27AE60',
    emotion: 'apertura',
    emoji: '🌿',
  },
  {
    id: 'ibisco',
    name: 'Ibisco',
    description: 'Passione e curiosità',
    color: '#C0392B',
    emotion: 'curiosità',
    emoji: '🌺',
  },
]

export default function JoinSessionPage() {
  const navigate = useNavigate()
  const { code } = useParams<{ code: string }>()
  const { join, markAnswered, sessionId, participantToken, hasAnswered } = useLiveParticipantStore()

  const [phase, setPhase] = useState<Phase>('loading')
  const [sessionTitle, setSessionTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  const [selectedTea, setSelectedTea] = useState<string | null>(null)
  const [qStep, setQStep] = useState(0)
  const [answers, setAnswers] = useState<QuestionnaireAnswer[]>([])
  const [curValue, setCurValue] = useState<string | undefined>()
  const [curIntensity, setCurIntensity] = useState(3)

  useEffect(() => {
    if (!code) { navigate('/'); return }

    // Se già uniti a questa sessione
    if (sessionId && hasAnswered) {
      setPhase('waiting')
      return
    }

    liveApi.getSession(code)
      .then(({ data }) => {
        setSessionTitle(data.title)
        setPhase('join')
      })
      .catch(() => {
        setError('Sessione non trovata o non disponibile.')
        setPhase('join')
      })
  }, [code])

  const handleJoin = async () => {
    if (!code) return
    setError(null)
    try {
      const { data } = await liveApi.join(0, code)
      join(data.session_id, code, data.session_title, data.participant_token)
      setPhase('sensory')
    } catch {
      setError('Impossibile accedere alla sessione. Verifica il codice.')
    }
  }

  const handleAnswer = async () => {
    if (!curValue || !participantToken || !code) return

    const newAnswer: QuestionnaireAnswer = {
      question_id: QUESTIONS[qStep].id,
      emotion_tag: curValue,
      answer_value: curValue,
      intensity: curIntensity,
    }

    const updated = [...answers, newAnswer]
    setAnswers(updated)

    if (qStep < QUESTIONS.length - 1) {
      setQStep((s) => s + 1)
      setCurValue(undefined)
      setCurIntensity(3)
      return
    }

    // Invia tutte le risposte
    await liveApi.sendAnswers(code, participantToken, updated).catch(() => {})
    markAnswered()
    setPhase('waiting')
  }

  if (phase === 'loading') return <LoadingSpinner message="Connessione alla sessione..." />

  // FASE: Scelta sensoriale (tisana)
  if (phase === 'sensory') {
    return (
      <div className="min-h-screen bg-sentimi-gradient flex flex-col items-center justify-center p-6 gap-6 animate-fade-in">
        <SentimiLogo size="sm" />

        <div className="max-w-sm w-full space-y-5">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-sentimi-gold/10 flex items-center justify-center mx-auto mb-3">
              <Coffee size={22} className="text-sentimi-gold" />
            </div>
            <h2 className="font-serif text-2xl text-sentimi-light">Prima di iniziare</h2>
            <p className="text-sentimi-muted text-sm mt-2 leading-relaxed">
              Scegli una tisana per accompagnarti. È un piccolo rito d'ingresso — non influenza le risposte.
            </p>
          </div>

          <div className="space-y-3">
            {TEAS.map((tea) => (
              <button
                key={tea.id}
                onClick={() => setSelectedTea(tea.id)}
                className={clsx(
                  'w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left',
                  selectedTea === tea.id
                    ? 'border-sentimi-gold/60 bg-sentimi-gold/5'
                    : 'border-white/10 bg-white/3 hover:border-white/20'
                )}
              >
                <span className="text-3xl">{tea.emoji}</span>
                <div className="flex-1">
                  <p className={clsx(
                    'font-medium text-sm',
                    selectedTea === tea.id ? 'text-sentimi-gold' : 'text-sentimi-light'
                  )}>
                    {tea.name}
                  </p>
                  <p className="text-sentimi-muted text-xs">{tea.description}</p>
                </div>
                {selectedTea === tea.id && (
                  <div className="w-4 h-4 rounded-full bg-sentimi-gold flex-shrink-0" />
                )}
              </button>
            ))}
          </div>

          <button
            onClick={() => setPhase('questionnaire')}
            disabled={!selectedTea}
            className="sentimi-btn-primary w-full disabled:opacity-40 flex items-center justify-center gap-2"
          >
            Continua
            <ChevronRight size={18} />
          </button>

          <button
            onClick={() => setPhase('questionnaire')}
            className="w-full text-sentimi-muted text-sm py-2 hover:text-sentimi-light transition-colors"
          >
            Salta questo passaggio
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'waiting') {
    return (
      <div className="min-h-screen bg-sentimi-gradient flex flex-col items-center justify-center p-6 gap-6 text-center">
        <SentimiLogo size="md" />
        <div className="sentimi-card max-w-sm w-full space-y-3">
          <Users size={32} className="text-sentimi-accent mx-auto" />
          <h2 className="font-serif text-xl text-sentimi-light">Aspetta la guida</h2>
          <p className="text-sentimi-muted text-sm">
            Le tue risposte sono state registrate. La guida condurrà la sessione sul tuo dispositivo.
          </p>
          <div className="flex items-center justify-center gap-2 text-sentimi-muted text-xs">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Sessione attiva
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'questionnaire') {
    const q = QUESTIONS[qStep]
    return (
      <div className="min-h-screen bg-sentimi-gradient flex flex-col p-6">
        <div className="flex gap-1 mb-8 mt-2">
          {QUESTIONS.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full"
              style={{ backgroundColor: i <= qStep ? '#e94560' : 'rgba(255,255,255,0.1)' }} />
          ))}
        </div>

        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full gap-6">
          <EmotionSlider
            question={q.text}
            options={q.options}
            value={curValue}
            intensity={curIntensity}
            onChange={(v, i) => { setCurValue(v); setCurIntensity(i) }}
          />

          <button
            onClick={handleAnswer}
            disabled={!curValue}
            className="sentimi-btn-primary w-full disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {qStep < QUESTIONS.length - 1 ? 'Avanti' : 'Invia le mie risposte'}
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    )
  }

  // phase === 'join'
  return (
    <div className="min-h-screen bg-sentimi-gradient flex flex-col items-center justify-center p-6 gap-6">
      <SentimiLogo size="md" />

      <div className="sentimi-card max-w-sm w-full space-y-4 animate-slide-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sentimi-accent/10 flex items-center justify-center">
            <Users size={20} className="text-sentimi-accent" />
          </div>
          <div>
            <h2 className="font-serif text-xl text-sentimi-light">{sessionTitle || 'Sessione SENTIMI'}</h2>
            <p className="text-sentimi-muted text-sm">Codice: <span className="font-mono text-sentimi-gold">{code}</span></p>
          </div>
        </div>

        <p className="text-sentimi-muted text-sm leading-relaxed">
          Stai per unirti alla sessione di gruppo. Prima di entrare ti chiediamo 2 brevi domande, in modo completamente anonimo.
        </p>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button onClick={handleJoin} className="sentimi-btn-primary w-full">
          Unisciti alla sessione
        </button>
      </div>
    </div>
  )
}
