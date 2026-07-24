import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScanLine, Users, LogIn } from 'lucide-react'
import SentimiLogo from '@/components/SentimiLogo'
import { useT } from '@/i18n'

export default function LandingPage() {
  const navigate = useNavigate()
  const t = useT()
  const [code, setCode] = useState('')
  const [mode, setMode] = useState<'home' | 'join'>('home')

  const handleJoinLive = () => {
    if (code.trim().length >= 4) {
      navigate(`/live/join/${code.trim().toUpperCase()}`)
    }
  }

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-6 gap-8">
      <SentimiLogo size="lg" />

      {mode === 'home' ? (
        <div className="w-full max-w-sm space-y-4 animate-slide-up">
          {/* Visita solo */}
          <button
            onClick={() => navigate('/scan')}
            className="sentimi-btn-primary w-full flex items-center justify-center gap-3"
          >
            <ScanLine size={22} />
            <div className="text-left">
              <div className="font-semibold">{t('ld.solo')}</div>
              <div className="text-xs opacity-75 font-normal">{t('ld.scan')}</div>
            </div>
          </button>

          {/* Join live */}
          <button
            onClick={() => setMode('join')}
            className="sentimi-btn-secondary w-full flex items-center justify-center gap-3"
          >
            <Users size={22} />
            <div className="text-left">
              <div className="font-semibold">{t('ld.group')}</div>
              <div className="text-xs opacity-60 font-normal">{t('ld.haveCode')}</div>
            </div>
          </button>

          {/* Guide/Admin */}
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 text-sentimi-muted text-sm flex items-center justify-center gap-2 hover:text-sentimi-deep transition-colors"
          >
            <LogIn size={16} />
            {t('ld.guide')}
          </button>
        </div>
      ) : (
        <div className="w-full max-w-sm space-y-4 animate-slide-up">
          <div className="sentimi-card">
            <h2 className="font-sans font-semibold text-xl text-sentimi-deep mb-1">
              {t('ld.joinS')}
            </h2>
            <p className="text-sentimi-muted text-sm mb-4 font-body">
              {t('ld.enterCode')}
            </p>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={t('ld.codePh')}
              maxLength={8}
              className="sentimi-input text-center font-mono text-xl tracking-widest uppercase"
              onKeyDown={(e) => e.key === 'Enter' && handleJoinLive()}
            />
          </div>

          <button
            onClick={handleJoinLive}
            disabled={code.trim().length < 4}
            className="sentimi-btn-primary w-full disabled:opacity-40"
          >
            {t('ld.enter')}
          </button>

          <button
            onClick={() => setMode('home')}
            className="w-full text-sentimi-muted text-sm py-2 hover:text-sentimi-deep transition-colors"
          >
            {t('ld.back')}
          </button>
        </div>
      )}
    </div>
  )
}
