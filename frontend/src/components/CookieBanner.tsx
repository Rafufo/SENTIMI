import { useState } from 'react'
import { Shield, ChevronDown, ChevronUp, Check, X, Bot } from 'lucide-react'
import { useGdprStore } from '@/store/gdprStore'
import clsx from 'clsx'

export default function CookieBanner() {
  const { decided, acceptAll, rejectOptional, setConsents } = useGdprStore()
  const [expanded, setExpanded] = useState(false)
  const [localAnalytics, setLocalAnalytics] = useState(false)
  const [localAi, setLocalAi] = useState(false)

  if (decided) return null

  const saveCustom = () =>
    setConsents({ analytics: localAnalytics, ai_processing: localAi })

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[9998] p-4">
      <div className="max-w-lg mx-auto sentimi-card shadow-xl border-sentimi-teal/20">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-sentimi-teal/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Shield size={16} className="text-sentimi-teal" />
          </div>
          <div>
            <p className="font-sans font-semibold text-sentimi-deep text-sm">
              Privacy, Cookie e Intelligenza Artificiale
            </p>
            <p className="text-sentimi-muted text-xs leading-relaxed font-body mt-0.5">
              SENTIMI usa dati anonimi e, con il tuo consenso, genera narrazioni tramite AI locale.
              Nessun dato personale viene condiviso con terze parti.{' '}
              <a
                href="/privacy"
                target="_blank"
                className="text-sentimi-teal underline underline-offset-2"
              >
                Informativa completa
              </a>
            </p>
          </div>
        </div>

        {/* Dettaglio consensi */}
        {expanded && (
          <div className="space-y-2 mb-3 pb-3 border-b border-sentimi-sabbia animate-fade-in">
            {/* Necessari */}
            <div className="flex items-center justify-between py-1.5">
              <div>
                <p className="text-xs font-sans font-semibold text-sentimi-deep">Cookie necessari</p>
                <p className="text-xs text-sentimi-muted font-body">Sessione anonima, autenticazione guida</p>
              </div>
              <div className="px-2 py-0.5 rounded-full bg-sentimi-teal/10 text-sentimi-teal text-xs font-body">
                Sempre attivi
              </div>
            </div>

            {/* Analytics */}
            <div className="flex items-center justify-between py-1.5">
              <div>
                <p className="text-xs font-sans font-semibold text-sentimi-deep">Analytics anonimi</p>
                <p className="text-xs text-sentimi-muted font-body">Conteggi aggregati: emozioni, durata visita</p>
              </div>
              <Toggle value={localAnalytics} onChange={setLocalAnalytics} />
            </div>

            {/* AI processing */}
            <div className="py-1.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Bot size={12} className="text-sentimi-teal" />
                  <p className="text-xs font-sans font-semibold text-sentimi-deep">
                    Contenuti generati da Intelligenza Artificiale
                  </p>
                </div>
                <Toggle value={localAi} onChange={setLocalAi} />
              </div>
              <p className="text-xs text-sentimi-muted font-body leading-relaxed pl-4">
                Consenso ai sensi dell'<strong>art. 50 EU AI Act</strong> e art. 13 GDPR.
                Un modello AI locale genera narrazioni poetiche personalizzate e la cartolina finale.
                Senza consenso vengono mostrati testi predefiniti.
                <strong> Nessun dato viene inviato a servizi esterni.</strong>
              </p>
            </div>
          </div>
        )}

        {/* Azioni */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-sentimi-muted hover:text-sentimi-deep transition-colors font-body"
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {expanded ? 'Meno dettagli' : 'Personalizza'}
          </button>

          <div className="flex-1" />

          {expanded ? (
            <button
              onClick={saveCustom}
              className="px-3 py-1.5 rounded-xl border border-sentimi-sabbia text-sentimi-deep text-xs font-sans hover:border-sentimi-teal/30 transition-colors"
            >
              Salva scelte
            </button>
          ) : (
            <button
              onClick={rejectOptional}
              className="px-3 py-1.5 rounded-xl border border-sentimi-sabbia text-sentimi-muted text-xs font-body hover:border-sentimi-teal/30 transition-colors flex items-center gap-1"
            >
              <X size={11} />
              Solo necessari
            </button>
          )}

          <button
            onClick={acceptAll}
            className="px-4 py-1.5 rounded-xl bg-sentimi-teal text-white text-xs font-sans font-semibold flex items-center gap-1"
          >
            <Check size={11} />
            Accetta tutto
          </button>
        </div>
      </div>
    </div>
  )
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={clsx(
        'w-10 h-5 rounded-full transition-colors flex-shrink-0 relative',
        value ? 'bg-sentimi-teal' : 'bg-sentimi-sabbia',
      )}
      role="switch"
      aria-checked={value}
    >
      <span
        className={clsx(
          'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all',
          value ? 'left-5' : 'left-0.5',
        )}
      />
    </button>
  )
}
