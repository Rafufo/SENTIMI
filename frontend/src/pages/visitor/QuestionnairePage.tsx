import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmotionSlider from '@/components/EmotionSlider'
import LoadingSpinner from '@/components/LoadingSpinner'
import { soloApi } from '@/api/endpoints'
import { useSoloStore } from '@/store/sessionStore'
import { useT } from '@/i18n'
import type { Emotion, QuestionnaireAnswer } from '@/types'
import { ChevronRight } from 'lucide-react'

const QUESTIONS = [
  {
    id: 1,
    textKey: 'qn.q1',
    options: [
      { value: 'quiete',     tkey: 'em.quiete',     color: '#6B8FA0' },
      { value: 'tensione',   tkey: 'em.tensione',   color: '#B83A30' },
      { value: 'meraviglia', tkey: 'em.meraviglia', color: '#E8941F' },
      { value: 'malinconia', tkey: 'em.malinconia', color: '#7B42A8' },
      { value: 'apertura',   tkey: 'em.apertura',   color: '#2A9A5A' },
      { value: 'curiosità',  tkey: 'em.curiosita',  color: '#2478B0' },
    ],
  },
  {
    id: 2,
    textKey: 'qn.q2',
    options: [
      { value: 'quiete',     tkey: 'q2.quiete',     color: '#6B8FA0' },
      { value: 'meraviglia', tkey: 'q2.meraviglia', color: '#E8941F' },
      { value: 'apertura',   tkey: 'q2.apertura',   color: '#2A9A5A' },
      { value: 'curiosità',  tkey: 'q2.curiosita',  color: '#2478B0' },
    ],
  },
  {
    id: 3,
    textKey: 'qn.q3',
    options: [
      { value: 'tensione',   tkey: 'q3.tensione',   color: '#B83A30' },
      { value: 'malinconia', tkey: 'q3.malinconia', color: '#7B42A8' },
      { value: 'apertura',   tkey: 'q3.apertura',   color: '#2A9A5A' },
      { value: 'quiete',     tkey: 'q3.quiete',     color: '#6B8FA0' },
    ],
  },
]

export default function QuestionnairePage() {
  const navigate = useNavigate()
  const t = useT()
  const { token, setEmotion, setPath } = useSoloStore()

  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<QuestionnaireAnswer[]>([])
  const [currentValue, setCurrentValue] = useState<string | undefined>()
  const [currentIntensity, setCurrentIntensity] = useState(3)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!token) {
    navigate('/solo/start')
    return null
  }

  const raw = QUESTIONS[step]
  const question = {
    id: raw.id,
    text: t(raw.textKey),
    options: raw.options.map((o) => ({ value: o.value, label: t(o.tkey), color: o.color })),
  }
  const isLast = step === QUESTIONS.length - 1

  const handleChange = (value: string, intensity: number) => {
    setCurrentValue(value)
    setCurrentIntensity(intensity)
  }

  const handleNext = async () => {
    if (!currentValue) return

    const newAnswer: QuestionnaireAnswer = {
      question_id: question.id,
      emotion_tag: currentValue,
      answer_value: currentValue,
      intensity: currentIntensity,
    }

    const updatedAnswers = [...answers, newAnswer]
    setAnswers(updatedAnswers)

    if (!isLast) {
      setStep((s) => s + 1)
      setCurrentValue(undefined)
      setCurrentIntensity(3)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const { data } = await soloApi.sendAnswers(token, updatedAnswers)
      if (data.dominant_emotion) {
        setEmotion(data.dominant_emotion as Emotion)
      }
      const pathRes = await soloApi.getPath(token)
      setPath(pathRes.data.path)
      navigate('/solo/path')
    } catch {
      setError(t('qn.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col p-6">
      {/* Progress bar */}
      <div className="flex gap-1.5 mb-8 mt-2">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= step ? '#0B6B6B' : '#E8DFD2' }}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full gap-6">
        <div className="animate-slide-up">
          <p className="text-sentimi-muted text-xs uppercase tracking-widest mb-2 font-body">
            {t('qn.of', { n: step + 1, t: QUESTIONS.length })}
          </p>

          <EmotionSlider
            question={question.text}
            options={question.options}
            value={currentValue}
            intensity={currentIntensity}
            onChange={handleChange}
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {loading ? (
          <LoadingSpinner message={t('qn.processing')} />
        ) : (
          <button
            onClick={handleNext}
            disabled={!currentValue}
            className="sentimi-btn-primary w-full disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isLast ? t('qn.discover') : t('qn.next')}
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </div>
  )
}
