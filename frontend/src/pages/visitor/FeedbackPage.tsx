import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSoloStore } from '@/store/sessionStore'
import { Star, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

type Helpfulness = 'molto' | 'parzialmente' | 'no'

export default function FeedbackPage() {
  const navigate = useNavigate()
  const { placeName } = useSoloStore()

  const [stars, setStars]         = useState(0)
  const [hoverStar, setHoverStar] = useState(0)
  const [helpfulness, setHelpfulness] = useState<Helpfulness | null>(null)
  const [note, setNote]           = useState('')

  const canProceed = stars > 0 && helpfulness !== null

  const handleContinue = () => {
    // In futuro: inviare il feedback all'API
    navigate('/solo/final')
  }

  const HELPFULNESS_OPTIONS: { value: Helpfulness; label: string }[] = [
    { value: 'molto',          label: 'Sì, molto' },
    { value: 'parzialmente',   label: 'In parte' },
    { value: 'no',             label: 'Non molto' },
  ]

  const STAR_LABELS = ['', 'Deludente', 'Così così', 'Buona', 'Bella', 'Indimenticabile']

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6 animate-fade-in">

        {/* Intestazione */}
        <div className="text-center space-y-1">
          <p className="text-sentimi-muted text-xs uppercase tracking-widest font-body">
            Fine visita · {placeName ?? 'SENTIMI'}
          </p>
          <h1 className="font-sans font-bold text-2xl text-sentimi-deep">
            Com'è andata?
          </h1>
          <p className="text-sentimi-muted text-sm font-body">
            Due domande veloci per migliorare l'esperienza
          </p>
        </div>

        {/* Domanda 1 — stelle */}
        <div className="sentimi-card space-y-3">
          <p className="font-sans font-semibold text-sentimi-deep text-sm">
            Quanto è stata significativa l'esperienza emotiva?
          </p>
          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onMouseEnter={() => setHoverStar(s)}
                onMouseLeave={() => setHoverStar(0)}
                onClick={() => setStars(s)}
                className="transition-transform hover:scale-110 focus:outline-none"
                aria-label={`${s} stelle`}
              >
                <Star
                  size={32}
                  className={clsx(
                    'transition-colors',
                    (hoverStar || stars) >= s
                      ? 'fill-sentimi-oro text-sentimi-oro'
                      : 'text-sentimi-sabbia fill-sentimi-sabbia',
                  )}
                />
              </button>
            ))}
          </div>
          {(hoverStar || stars) > 0 && (
            <p className="text-center text-xs text-sentimi-muted font-body animate-fade-in">
              {STAR_LABELS[hoverStar || stars]}
            </p>
          )}
        </div>

        {/* Domanda 2 — narrazione AI */}
        <div className="sentimi-card space-y-3">
          <p className="font-sans font-semibold text-sentimi-deep text-sm">
            La narrazione AI ti ha aiutato a vedere l'opera in modo diverso?
          </p>
          <div className="flex gap-2">
            {HELPFULNESS_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setHelpfulness(value)}
                className={clsx(
                  'flex-1 py-2 px-3 rounded-xl text-sm font-body border transition-all',
                  helpfulness === value
                    ? 'bg-sentimi-teal text-white border-sentimi-teal font-semibold'
                    : 'border-sentimi-sabbia text-sentimi-muted hover:border-sentimi-teal/40 hover:text-sentimi-deep',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Campo opzionale */}
        <div className="sentimi-card space-y-2">
          <p className="font-sans font-semibold text-sentimi-deep text-sm">
            Vuoi aggiungere qualcosa?{' '}
            <span className="text-sentimi-muted font-normal">(facoltativo)</span>
          </p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Un pensiero, un'impressione, un suggerimento…"
            rows={3}
            maxLength={300}
            className="sentimi-input resize-none font-body text-sm w-full"
          />
          {note.length > 0 && (
            <p className="text-right text-xs text-sentimi-muted font-body">{note.length}/300</p>
          )}
        </div>

        {/* CTA */}
        <button
          onClick={handleContinue}
          disabled={!canProceed}
          className="w-full sentimi-btn-accent flex items-center justify-center gap-2 disabled:opacity-40"
        >
          Continua
          <ChevronRight size={18} />
        </button>

        <button
          onClick={() => navigate('/solo/final')}
          className="w-full text-center text-xs text-sentimi-muted font-body hover:text-sentimi-deep transition-colors py-1"
        >
          Salta
        </button>
      </div>
    </div>
  )
}
