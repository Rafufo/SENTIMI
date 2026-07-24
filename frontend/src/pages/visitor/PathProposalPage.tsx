import { useNavigate } from 'react-router-dom'
import { useSoloStore } from '@/store/sessionStore'
import { useT } from '@/i18n'
import SentimiLogo from '@/components/SentimiLogo'
import MapDisplay from '@/components/MapDisplay'
import { Clock, ArrowRight } from 'lucide-react'

export default function PathProposalPage() {
  const navigate = useNavigate()
  const t = useT()
  const { path, dominantEmotion, placeName } = useSoloStore()

  if (!path) {
    navigate('/solo/start')
    return null
  }

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col p-6 gap-6">
      <SentimiLogo size="sm" className="mt-4" />

      <div className="flex-1 flex flex-col max-w-md mx-auto w-full gap-6 animate-slide-up">

        {/* Emozione dominante */}
        {dominantEmotion && (
          <div
            className="sentimi-card border-l-4"
            style={{ borderLeftColor: dominantEmotion.color }}
          >
            <p className="font-sans font-semibold text-sentimi-deep text-lg mb-1">
              {dominantEmotion.safe_copy ?? t('pp.disposition', { name: dominantEmotion.name })}
            </p>
            <p className="text-sentimi-muted text-sm font-body">
              {t('pp.propose')}{' '}
              <strong className="text-sentimi-deep">{placeName}</strong>.
            </p>
          </div>
        )}

        {/* Info percorso */}
        <div className="sentimi-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-sans font-semibold text-xl text-sentimi-deep">{path.title}</h2>
            <div className="flex items-center gap-1 text-sentimi-muted text-sm">
              <Clock size={14} />
              <span>{path.duration_minutes}'</span>
            </div>
          </div>

          {path.target_direction && (
            <p className="text-sentimi-muted text-sm italic mb-4 font-body">
              {t('pp.direction')}: {path.target_direction}
            </p>
          )}

          <MapDisplay steps={path.steps} currentIndex={0} />
        </div>

        <button
          onClick={() => navigate('/solo/work/0')}
          className="sentimi-btn-primary w-full flex items-center justify-center gap-2"
        >
          {t('pp.start')}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}
