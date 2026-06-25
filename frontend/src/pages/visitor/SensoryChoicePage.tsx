import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SentimiLogo from '@/components/SentimiLogo'
import clsx from 'clsx'

const SENSORY_OPTIONS = [
  {
    id: 'camomilla',
    name: 'Camomilla',
    subtitle: 'Ricomposizione e quiete',
    color: '#E8941F',
    emoji: '🌼',
    note: 'Un momento di pausa prima della scoperta',
  },
  {
    id: 'menta',
    name: 'Menta',
    subtitle: 'Energia e apertura',
    color: '#2A9A5A',
    emoji: '🌿',
    note: 'Risveglia i sensi, prepara la mente',
  },
  {
    id: 'ibisco',
    name: 'Ibisco',
    subtitle: 'Passione e curiosità',
    color: '#B83A30',
    emoji: '🌺',
    note: "Intensità e colore per vivere l'opera",
  },
  {
    id: 'lavanda',
    name: 'Lavanda',
    subtitle: 'Riflessione e profondità',
    color: '#7B42A8',
    emoji: '💜',
    note: 'Per chi vuole contemplare in silenzio',
  },
]

export default function SensoryChoicePage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col p-6">
      <SentimiLogo size="sm" className="mt-4" />

      <div className="flex-1 flex flex-col justify-center gap-6 max-w-md mx-auto w-full animate-slide-up">
        <div className="text-center space-y-2">
          <p className="text-sentimi-muted text-xs uppercase tracking-widest font-body">
            Momento sensoriale
          </p>
          <h1 className="font-sans font-semibold text-2xl text-sentimi-deep">
            Prima di iniziare,
            <br />
            scegli la tua tisana
          </h1>
          <p className="text-sentimi-muted text-sm leading-relaxed font-body">
            La tisana accompagnerà la tua visita come un accordo emotivo iniziale.
            Puoi saltare questo passaggio.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {SENSORY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelected(opt.id)}
              className={clsx(
                'sentimi-card text-left transition-all duration-200 border-2',
                selected === opt.id
                  ? 'border-opacity-80 scale-[1.02] shadow-md'
                  : 'border-transparent hover:border-sentimi-sabbia',
              )}
              style={selected === opt.id ? { borderColor: opt.color + '99' } : {}}
            >
              <div className="text-3xl mb-2">{opt.emoji}</div>
              <p className="font-sans font-semibold text-sentimi-deep text-sm">{opt.name}</p>
              <p className="text-xs mt-0.5 font-body" style={{ color: opt.color }}>
                {opt.subtitle}
              </p>
              <p className="text-sentimi-muted text-xs mt-1.5 leading-snug font-body">{opt.note}</p>
              {selected === opt.id && (
                <div
                  className="mt-2 text-xs font-medium px-2 py-0.5 rounded-full inline-block"
                  style={{ backgroundColor: opt.color + '22', color: opt.color }}
                >
                  Selezionata
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/solo/questionnaire')}
            disabled={!selected}
            className="sentimi-btn-primary w-full disabled:opacity-40"
          >
            Continua con{' '}
            {selected ? SENSORY_OPTIONS.find((o) => o.id === selected)?.name : 'la tisana'}
          </button>
          <button
            onClick={() => navigate('/solo/questionnaire')}
            className="w-full text-center text-sentimi-muted text-sm underline underline-offset-2 hover:text-sentimi-deep transition-colors font-body"
          >
            Salta questo passaggio →
          </button>
        </div>
      </div>
    </div>
  )
}
