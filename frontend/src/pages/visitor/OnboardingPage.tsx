import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Clock, Globe } from 'lucide-react'
import SentimiLogo from '@/components/SentimiLogo'
import LoadingSpinner from '@/components/LoadingSpinner'
import { soloApi } from '@/api/endpoints'
import { useSoloStore } from '@/store/sessionStore'
import { useT } from '@/i18n'
import type { Language } from '@/types'
import clsx from 'clsx'

const LANGUAGES: { value: Language; label: string; flag: string }[] = [
  { value: 'it', label: 'Italiano', flag: '🇮🇹' },
  { value: 'en', label: 'English',  flag: '🇬🇧' },
  { value: 'fr', label: 'Français', flag: '🇫🇷' },
  { value: 'de', label: 'Deutsch',  flag: '🇩🇪' },
  { value: 'es', label: 'Español',  flag: '🇪🇸' },
]

const DURATIONS = [15, 30, 45, 60]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const placeId = Number(params.get('place') ?? 1)

  const [language, setLanguage] = useState<Language>('it')
  const [duration, setDuration] = useState(30)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // L'interfaccia di questa pagina si traduce dal vivo con la lingua scelta qui.
  const t = useT(language)
  const initSession = useSoloStore((s) => s.initSession)

  const handleStart = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await soloApi.start(placeId, language, duration)
      initSession(data, language, duration)
      navigate('/solo/sensory')
    } catch {
      setError(t('ob.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col p-6 gap-6">
      <SentimiLogo size="sm" className="mt-4" />

      <div className="flex-1 flex flex-col justify-center gap-6 max-w-md mx-auto w-full">
        <div className="animate-slide-up space-y-6">

          {/* Lingua */}
          <div className="sentimi-card">
            <div className="flex items-center gap-2 mb-3">
              <Globe size={16} className="text-sentimi-teal" />
              <h2 className="font-sans font-semibold text-sentimi-deep">{t('ob.lang')}</h2>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  onClick={() => setLanguage(lang.value)}
                  className={clsx(
                    'py-2 px-3 rounded-xl text-sm text-center border transition-all',
                    language === lang.value
                      ? 'bg-sentimi-teal text-white border-sentimi-teal font-medium'
                      : 'border-sentimi-sabbia text-sentimi-muted hover:border-sentimi-teal/40 hover:text-sentimi-deep'
                  )}
                >
                  <div>{lang.flag}</div>
                  <div className="text-xs mt-0.5">{lang.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Durata */}
          <div className="sentimi-card">
            <div className="flex items-center gap-2 mb-3">
              <Clock size={16} className="text-sentimi-teal" />
              <h2 className="font-sans font-semibold text-sentimi-deep">{t('ob.time')}</h2>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={clsx(
                    'py-3 rounded-xl text-sm border transition-all',
                    duration === d
                      ? 'bg-sentimi-teal text-white border-sentimi-teal font-semibold'
                      : 'border-sentimi-sabbia text-sentimi-muted hover:border-sentimi-teal/40 hover:text-sentimi-deep'
                  )}
                >
                  <div className="font-semibold">{d}'</div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          {loading ? (
            <LoadingSpinner message={t('ob.preparing')} />
          ) : (
            <button onClick={handleStart} className="sentimi-btn-primary w-full">
              {t('ob.start')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
