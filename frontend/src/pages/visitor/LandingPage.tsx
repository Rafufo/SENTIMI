import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScanLine, Users, LogIn } from 'lucide-react'
import SentimiLogo from '@/components/SentimiLogo'

export default function LandingPage() {
  const navigate = useNavigate()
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
              <div className="font-semibold">Visita Solo</div>
              <div className="text-xs opacity-75 font-normal">Scansiona QR dell'opera o del luogo</div>
            </div>
          </button>

          {/* Join live */}
          <button
            onClick={() => setMode('join')}
            className="sentimi-btn-secondary w-full flex items-center justify-center gap-3"
          >
            <Users size={22} />
            <div className="text-left">
              <div className="font-semibold">Unisciti a un gruppo</div>
              <div className="text-xs opacity-60 font-normal">Hai un codice sessione? Entra qui</div>
            </div>
          </button>

          {/* Guide/Admin */}
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 text-sentimi-muted text-sm flex items-center justify-center gap-2 hover:text-sentimi-deep transition-colors"
          >
            <LogIn size={16} />
            Accesso guida / admin
          </button>
        </div>
      ) : (
        <div className="w-full max-w-sm space-y-4 animate-slide-up">
          <div className="sentimi-card">
            <h2 className="font-sans font-semibold text-xl text-sentimi-deep mb-1">
              Unisciti alla sessione
            </h2>
            <p className="text-sentimi-muted text-sm mb-4 font-body">
              Inserisci il codice fornito dalla guida o dal capogruppo.
            </p>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Codice sessione (es. AB1234)"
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
            Entra nella sessione
          </button>

          <button
            onClick={() => setMode('home')}
            className="w-full text-sentimi-muted text-sm py-2 hover:text-sentimi-deep transition-colors"
          >
            ← Indietro
          </button>
        </div>
      )}
    </div>
  )
}
