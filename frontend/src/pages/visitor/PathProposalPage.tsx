import { useNavigate } from 'react-router-dom'
import { useSoloStore } from '@/store/sessionStore'
import { useT, emotionKey } from '@/i18n'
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

  // Titolo e direzione localizzati dal target_direction ("start→target"),
  // traducendo i nomi delle emozioni. Se il formato non c'e', si usa il titolo grezzo.
  const dirs = (path.target_direction ?? '').split('→').map((x) => x.trim())
  const fromE = emotionKey(dirs[0]) ? t(emotionKey(dirs[0])) : dirs[0]
  const toE = emotionKey(dirs[1]) ? t(emotionKey(dirs[1])) : dirs[1]
  const localTitle = dirs.length === 2 && dirs[0] && dirs[1]
    ? t('pp.fromTo', { from: fromE, to: toE })
    : path.title

  // safe_copy localizzato per emozione; se emozione ignota, ripiega sul testo
  // del backend o sulla disposizione generica.
  const scKey = dominantEmotion ? emotionKey(dominantEmotion.name).replace('em.', 'sc.') : ''
  const disposition = scKey
    ? t(scKey)
    : (dominantEmotion?.safe_copy ?? t('pp.disposition', { name: dominantEmotion?.name ?? '' }))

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
              {disposition}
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
            <h2 className="font-sans font-semibold text-xl text-sentimi-deep">{localTitle}</h2>
            <div className="flex items-center gap-1 text-sentimi-muted text-sm">
              <Clock size={14} />
              <span>{path.duration_minutes}'</span>
            </div>
          </div>

          {dirs.length === 2 && dirs[0] && dirs[1] && (
            <p className="text-sentimi-muted text-sm italic mb-4 font-body">
              {t('pp.direction')}: {fromE} → {toE}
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
