import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSoloStore } from '@/store/sessionStore'
import { useT } from '@/i18n'
import { Star, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

type Helpfulness = 'molto' | 'parzialmente' | 'no'

export default function FeedbackPage() {
  const navigate = useNavigate()
  const t = useT()
  const { placeName } = useSoloStore()

  const [stars, setStars]         = useState(0)
  const [hoverStar, setHoverStar] = useState(0)
  const [helpfulness, setHelpfulness] = useState<Helpfulness | null>(null)
  const [note, setNote]           = useState('')

  const canProceed = stars > 0 && helpfulness !== null

  const handleContinue = () => {
    navigate('/solo/final')
  }

  const HELPFULNESS_OPTIONS: { value: Helpfulness; tkey: string }[] = [
    { value: 'molto',          tkey: 'fb.yes' },
    { value: 'parzialmente',   tkey: 'fb.partly' },
    { value: 'no',             tkey: 'fb.notMuch' },
  ]

  const starLabel = (n: number) => (n >= 1 && n <= 5 ? t('star.' + n) : '')

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6 animate-fade-in">

        {/* Intestazione */}
        <div className="text-center space-y-1">
          <p className="text-sentimi-muted text-xs uppercase tracking-widest font-body">
            {t('fb.end')} · {placeName ?? 'SENTIMI'}
          </p>
          <h1 className="font-sans font-bold text-2xl text-sentimi-deep">
            {t('fb.how')}
          </h1>
          <p className="text-sentimi-muted text-sm font-body">
            {t('fb.two')}
          </p>
        </div>

        {/* Domanda 1 — stelle */}
        <div className="sentimi-card space-y-3">
          <p className="font-sans font-semibold text-sentimi-deep text-sm">
            {t('fb.q1')}
          </p>
          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onMouseEnter={() => setHoverStar(s)}
                onMouseLeave={() => setHoverStar(0)}
                onClick={() => setStars(s)}
                className="transition-transform hover:scale-110 focus:outline-none"
                aria-label={`${s}`}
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
              {starLabel(hoverStar || stars)}
            </p>
          )}
        </div>

        {/* Domanda 2 — narrazione AI */}
        <div className="sentimi-card space-y-3">
          <p className="font-sans font-semibold text-sentimi-deep text-sm">
            {t('fb.q2')}
          </p>
          <div className="flex gap-2">
            {HELPFULNESS_OPTIONS.map(({ value, tkey }) => (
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
                {t(tkey)}
              </button>
            ))}
          </div>
        </div>

        {/* Campo opzionale */}
        <div className="sentimi-card space-y-2">
          <p className="font-sans font-semibold text-sentimi-deep text-sm">
            {t('fb.addQ')}{' '}
            <span className="text-sentimi-muted font-normal">{t('fb.optional')}</span>
          </p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('fb.placeholder')}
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
          {t('fb.continue')}
          <ChevronRight size={18} />
        </button>

        <button
          onClick={() => navigate('/solo/final')}
          className="w-full text-center text-xs text-sentimi-muted font-body hover:text-sentimi-deep transition-colors py-1"
        >
          {t('fb.skip')}
        </button>
      </div>
    </div>
  )
}
