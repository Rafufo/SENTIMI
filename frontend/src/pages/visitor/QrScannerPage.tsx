import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { ScanLine, X, Keyboard } from 'lucide-react'
import SentimiLogo from '@/components/SentimiLogo'

type ScanMode = 'camera' | 'manual'

function parseQrValue(value: string): { type: 'place' | 'live' | 'unknown'; id?: number; code?: string } {
  try {
    const url = new URL(value)
    // URL es: https://sentimi.app/solo/start?place=42
    const placeId = url.searchParams.get('place')
    if (placeId) return { type: 'place', id: Number(placeId) }
    // URL es: https://sentimi.app/live/join/AB1234
    const liveMatch = url.pathname.match(/\/live\/join\/([A-Z0-9]+)/i)
    if (liveMatch) return { type: 'live', code: liveMatch[1].toUpperCase() }
  } catch {
    // Non è un URL — prova come codice sessione diretto
    if (/^[A-Z0-9]{4,8}$/i.test(value.trim())) {
      return { type: 'live', code: value.trim().toUpperCase() }
    }
    // Numero puro = place ID
    if (/^\d+$/.test(value.trim())) {
      return { type: 'place', id: Number(value.trim()) }
    }
  }
  return { type: 'unknown' }
}

export default function QrScannerPage() {
  const navigate = useNavigate()
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [mode, setMode]           = useState<ScanMode>('camera')
  const [scanning, setScanning]   = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [error, setError]         = useState<string | null>(null)
  const [cameraError, setCameraError] = useState(false)

  const handleScanned = (value: string) => {
    const result = parseQrValue(value)
    if (result.type === 'place' && result.id) {
      navigate(`/solo/start?place=${result.id}`)
    } else if (result.type === 'live' && result.code) {
      navigate(`/live/join/${result.code}`)
    } else {
      setError('QR non riconosciuto. Prova a inserire il codice manualmente.')
    }
  }

  const startScanner = async () => {
    setError(null)
    try {
      const cameras = await Html5Qrcode.getCameras()
      if (!cameras?.length) throw new Error('Nessuna fotocamera trovata')

      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner

      const cameraId = cameras[cameras.length - 1].id // preferisce fotocamera posteriore (ultimo nell'elenco)

      await scanner.start(
        { deviceId: cameraId },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          scanner.stop().catch(() => {})
          handleScanned(text)
        },
        () => {} // ignora errori di frame
      )
      setScanning(true)
    } catch {
      setCameraError(true)
      setMode('manual')
    }
  }

  const stopScanner = () => {
    scannerRef.current?.stop().catch(() => {})
    scannerRef.current = null
    setScanning(false)
  }

  useEffect(() => {
    if (mode === 'camera' && !cameraError) {
      startScanner()
    }
    return () => stopScanner()
  }, [mode])

  const handleManualSubmit = () => {
    if (manualCode.trim()) handleScanned(manualCode.trim())
  }

  return (
    <div className="min-h-screen bg-sentimi-dark flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5">
        <SentimiLogo size="sm" />
        <button
          onClick={() => { stopScanner(); navigate('/') }}
          className="p-2 rounded-xl text-sentimi-muted hover:text-sentimi-light hover:bg-white/5 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">

        {mode === 'camera' && !cameraError ? (
          <div className="w-full max-w-sm space-y-4 animate-fade-in">
            <div className="text-center">
              <h1 className="font-serif text-2xl text-sentimi-light">Scansiona il QR</h1>
              <p className="text-sentimi-muted text-sm mt-1">Punta la fotocamera sul QR code dell'opera o del luogo</p>
            </div>

            {/* Viewfinder */}
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-square max-w-[320px] mx-auto">
              <div id="qr-reader" className="w-full h-full" />
              {/* Mirino overlay */}
              {scanning && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-48 h-48 border-2 border-sentimi-accent/70 rounded-2xl relative">
                    {/* Angoli */}
                    {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((pos) => (
                      <div key={pos} className={`absolute ${pos} w-6 h-6 border-sentimi-accent border-2 rounded-sm`} />
                    ))}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <ScanLine size={28} className="text-sentimi-accent animate-pulse-slow" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <button
              onClick={() => { stopScanner(); setMode('manual') }}
              className="w-full flex items-center justify-center gap-2 text-sentimi-muted text-sm py-3 hover:text-sentimi-light transition-colors"
            >
              <Keyboard size={16} />
              Inserisci codice manualmente
            </button>
          </div>

        ) : (
          <div className="w-full max-w-sm space-y-6 animate-slide-up">
            <div className="text-center">
              <h1 className="font-serif text-2xl text-sentimi-light">
                {cameraError ? 'Fotocamera non disponibile' : 'Inserisci il codice'}
              </h1>
              <p className="text-sentimi-muted text-sm mt-1">
                {cameraError
                  ? 'Inserisci manualmente il codice dell\'opera o il codice sessione.'
                  : 'Scrivi il codice visibile sul pannello o fornito dalla guida.'}
              </p>
            </div>

            <div className="sentimi-card space-y-4">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                placeholder="Codice opera o sessione"
                maxLength={20}
                className="sentimi-input text-center font-mono text-lg tracking-widest uppercase"
                onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                autoFocus
              />
              {error && <p className="text-red-400 text-xs">{error}</p>}
            </div>

            <button
              onClick={handleManualSubmit}
              disabled={!manualCode.trim()}
              className="sentimi-btn-primary w-full disabled:opacity-40"
            >
              Continua
            </button>

            {!cameraError && (
              <button
                onClick={() => { setError(null); setMode('camera') }}
                className="w-full flex items-center justify-center gap-2 text-sentimi-muted text-sm py-2 hover:text-sentimi-light transition-colors"
              >
                <ScanLine size={16} />
                Usa fotocamera
              </button>
            )}

            <button
              onClick={() => navigate('/')}
              className="w-full text-sentimi-muted text-sm py-2 hover:text-sentimi-light transition-colors"
            >
              ← Torna alla home
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
