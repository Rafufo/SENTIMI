import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSoloStore } from '@/store/sessionStore'
import { soloApi, aiApi } from '@/api/endpoints'
import SentimiLogo from '@/components/SentimiLogo'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Sparkles } from 'lucide-react'

const WORD_SUGGESTIONS = [
  'silenzio', 'luce', 'meraviglia', 'radici', 'respiro',
  'confine', 'presenza', 'vuoto', 'colore', 'tempo',
  'movimento', 'memoria', 'soglia', 'eco', 'trama',
]

export default function FinalPage() {
  const navigate = useNavigate()
  const { token, dominantEmotion, placeName, setFinalWord, completeSession, resetSolo } = useSoloStore()

  const [word, setWord] = useState('')
  const [loading, setLoading] = useState(false)
  const [card, setCard] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const handleSubmit = async () => {
    if (!word.trim() || !token) return
    setLoading(true)
    try {
      await soloApi.storeFinal(token, word.trim())
      setFinalWord(word.trim())
      completeSession()
      const { data } = await aiApi.generateFinalCard(
        word.trim(),
        dominantEmotion?.name,
        placeName ?? 'il museo',
      )
      setCard(data.parsed?.intro ?? data.output ?? null)
      setDone(true)
    } catch {
      setDone(true)
    } finally {
      setLoading(false)
    }
  }

  const handleRestart = () => {
    resetSolo()
    navigate('/')
  }

  if (done) {
    return (
      <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-8 gap-8 text-center animate-fade-in">
        <SentimiLogo size="md" />

        <div className="sentimi-card max-w-sm w-full space-y-5 animate-slide-up">
          {dominantEmotion && (
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mx-auto"
              style={{ backgroundColor: `${dominantEmotion.color}18`, color: dominantEmotion.color }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dominantEmotion.color }} />
              {dominantEmotion.name}
            </div>
          )}

          <div className="text-4xl font-sans font-bold text-sentimi-oro italic">"{word}"</div>

          {card && (
            <p className="font-body text-sentimi-deep/80 text-lg leading-relaxed italic">{card}</p>
          )}

          <div className="border-t border-sentimi-sabbia pt-4">
            <p className="text-sentimi-muted text-sm font-body">
              Hai visitato{' '}
              <strong className="text-sentimi-deep">{placeName ?? 'il museo'}</strong> con SENTIMI.
            </p>
            <p className="text-sentimi-muted/60 text-xs mt-1 font-body">
              La tua esperienza è rimasta anonima.
            </p>
          </div>
        </div>

        <button onClick={handleRestart} className="sentimi-btn-secondary">
          Nuova visita
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-6 gap-6">
      <SentimiLogo size="sm" />

      <div className="sentimi-card max-w-sm w-full space-y-6 animate-slide-up">
        <div>
          <h2 className="font-sans font-semibold text-2xl text-sentimi-deep mb-2">
            Una parola per chiudere
          </h2>
          <p className="text-sentimi-muted text-sm leading-relaxed font-body">
            Al termine di questa visita, quale parola risuona in te? Scegli tra i suggerimenti o
            scrivi la tua.
          </p>
        </div>

        {/* Suggerimenti */}
        <div className="flex flex-wrap gap-2">
          {WORD_SUGGESTIONS.map((w) => (
            <button
              key={w}
              onClick={() => setWord(w)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-all font-body ${
                word === w
                  ? 'bg-sentimi-oro text-white border-sentimi-oro font-medium'
                  : 'border-sentimi-sabbia text-sentimi-muted hover:border-sentimi-teal/40 hover:text-sentimi-deep'
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="o scrivi la tua parola..."
          maxLength={50}
          className="sentimi-input text-center font-sans text-xl"
        />
      </div>

      {loading ? (
        <LoadingSpinner message="Creando la tua cartolina..." />
      ) : (
        <button
          onClick={handleSubmit}
          disabled={!word.trim()}
          className="sentimi-btn-accent w-full max-w-sm disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <Sparkles size={18} />
          Ricevi la tua cartolina
        </button>
      )}
    </div>
  )
}
