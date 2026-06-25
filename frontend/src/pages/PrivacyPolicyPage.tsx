import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Shield, Bot } from 'lucide-react'
import SentimiLogo from '@/components/SentimiLogo'
import { useGdprStore } from '@/store/gdprStore'

export default function PrivacyPolicyPage() {
  const navigate = useNavigate()
  const { reset } = useGdprStore()

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm">
      {/* Header */}
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sentimi-muted hover:text-sentimi-deep transition-colors font-body text-sm"
          >
            <ArrowLeft size={16} /> Indietro
          </button>
          <SentimiLogo size="sm" />
        </div>

        <div className="sentimi-card space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sentimi-teal/10 flex items-center justify-center">
              <Shield size={20} className="text-sentimi-teal" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-2xl text-sentimi-deep">Privacy Policy</h1>
              <p className="text-sentimi-muted text-xs font-body">Ultimo aggiornamento: giugno 2026</p>
            </div>
          </div>

          <Section title="1. Titolare del trattamento">
            SENTIMI — Progetto museale. Per informazioni: raffaeleufoalfano@gmail.com
          </Section>

          <Section title="2. Dati raccolti">
            SENTIMI raccoglie <strong>esclusivamente dati anonimi</strong>:
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Risposte emotive al questionario (senza identificativo personale)</li>
              <li>Parola finale della visita (anonimizzata)</li>
              <li>Statistiche aggregate sull'uso dell'applicazione</li>
            </ul>
            <p className="mt-2">
              Non raccogliamo nome, email, telefono o qualsiasi dato che possa identificarti direttamente.
            </p>
          </Section>

          <Section title="3. Cookie e storage locale">
            Utilizziamo esclusivamente:
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Cookie di sessione necessari</strong>: indispensabili per il funzionamento</li>
              <li><strong>localStorage</strong>: per conservare le tue preferenze di consenso e la sessione corrente</li>
              <li><strong>Analytics anonimo</strong> (solo con consenso): conteggi aggregati di emozioni e durate</li>
            </ul>
          </Section>

          <Section title="4. Elaborazione con Intelligenza Artificiale">
            <div className="flex items-start gap-2 bg-sentimi-teal/5 border border-sentimi-teal/20 rounded-xl p-3 mb-3">
              <Bot size={16} className="text-sentimi-teal flex-shrink-0 mt-0.5" />
              <p className="text-sentimi-deep/80 text-sm">
                <strong>Informativa ai sensi dell'art. 50 del Regolamento UE sull'Intelligenza Artificiale (EU AI Act)
                e dell'art. 13 GDPR.</strong>
              </p>
            </div>
            <p className="mb-2">
              SENTIMI utilizza un sistema di intelligenza artificiale (modello linguistico <em>qwen2.5</em>,
              eseguito localmente tramite Ollama) per generare:
            </p>
            <ul className="list-disc pl-5 mb-2 space-y-1">
              <li>Narrazioni personalizzate sulle opere d'arte, calibrate sulla tua disposizione emotiva</li>
              <li>La cartolina poetica finale della visita</li>
            </ul>
            <p className="mb-2">
              <strong>Tutto avviene in locale</strong>: nessun dato viene trasmesso a servizi cloud esterni
              o a terze parti. Il modello AI risiede sul server del museo.
            </p>
            <p className="mb-2">
              I contenuti generati dall'AI sono di natura <strong>culturale e poetica</strong>.
              Il sistema non effettua diagnosi psicologiche né valutazioni cliniche.
              Ogni testo prodotto dall'AI è soggetto a revisione curatoriale prima dell'approvazione.
            </p>
            <p>
              Puoi negare il consenso all'elaborazione AI in qualsiasi momento tramite
              le preferenze cookie: in tal caso verranno mostrati testi redazionali predefiniti
              anziché contenuti generati dall'AI.
            </p>
          </Section>

          <Section title="5. Conservazione dei dati">
            I dati anonimi vengono conservati per un massimo di 12 mesi a scopo di ricerca.
            Non esiste possibilità di ricollegare i dati a una persona fisica.
          </Section>

          <Section title="6. I tuoi diritti (GDPR Art. 15-22)">
            Poiché i dati sono anonimi, non è tecnicamente possibile esercitare il diritto di accesso
            o cancellazione su dati già raccolti (non siamo in grado di identificarti).
            <p className="mt-2">
              Puoi tuttavia <strong>ritirare il tuo consenso</strong> in qualsiasi momento tramite
              il pulsante qui sotto — le future sessioni non raccoglieranno dati analitici.
            </p>
          </Section>

          <Section title="7. Minori">
            SENTIMI non raccoglie intenzionalmente dati da utenti sotto i 14 anni.
          </Section>

          <Section title="8. Contatti e reclami">
            Per qualsiasi domanda: raffaeleufoalfano@gmail.com
            <br />
            Hai il diritto di presentare reclamo al Garante Privacy (www.garanteprivacy.it).
          </Section>

          {/* Ritiro consenso */}
          <div className="border-t border-sentimi-sabbia pt-4">
            <p className="text-sm text-sentimi-muted font-body mb-3">
              Vuoi modificare le tue preferenze di consenso?
            </p>
            <button
              onClick={() => { reset(); navigate('/') }}
              className="sentimi-btn-secondary text-sm"
            >
              Ripristina preferenze cookie
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans font-semibold text-sentimi-deep mb-2">{title}</h2>
      <div className="text-sentimi-deep/75 text-sm leading-relaxed font-body">{children}</div>
    </div>
  )
}
