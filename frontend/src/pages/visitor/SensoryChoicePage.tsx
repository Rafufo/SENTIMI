import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SentimiLogo from '@/components/SentimiLogo'
import { useT } from '@/i18n'
import clsx from 'clsx'

const SENSORY_OPTIONS = [
  { id: 'camomilla', color: '#E8941F', emoji: '🌼' },
  { id: 'menta',     color: '#2A9A5A', emoji: '🌿' },
  { id: 'ibisco',    color: '#B83A30', emoji: '🌺' },
  { id: 'lavanda',   color: '#7B42A8', emoji: '💜' },
]

export default function SensoryChoicePage() {
  const navigate = useNavigate()
  const t = useT()
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col p-6">
      <SentimiLogo size="sm" className="mt-4" />

      <div className="flex-1 flex flex-col justify-center gap-6 max-w-md mx-auto w-full animate-slide-up">
        <div className="text-center space-y-2">
          <p className="text-sentimi-muted text-xs uppercase tracking-widest font-body">
            {t('sn.moment')}
          </p>
          <h1 className="font-sans font-semibold text-2xl text-sentimi-deep">
            {t('sn.title')}
          </h1>
          <p className="text-sentimi-muted text-sm leading-relaxed font-body">
            {t('sn.subtitle')}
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
              <p className="font-sans font-semibold text-sentimi-deep text-sm">{t('tea.' + opt.id + '.n')}</p>
              <p className="text-xs mt-0.5 font-body" style={{ color: opt.color }}>
                {t('tea.' + opt.id + '.s')}
              </p>
              <p className="text-sentimi-muted text-xs mt-1.5 leading-snug font-body">{t('tea.' + opt.id + '.t')}</p>
              {selected === opt.id && (
                <div
                  className="mt-2 text-xs font-medium px-2 py-0.5 rounded-full inline-block"
                  style={{ backgroundColor: opt.color + '22', color: opt.color }}
                >
                  {t('sn.selected')}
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
            {t('sn.continue')}{' '}
            {selected ? t('tea.' + selected + '.n') : t('sn.theTea')}
          </button>
          <button
            onClick={() => navigate('/solo/questionnaire')}
            className="w-full text-center text-sentimi-muted text-sm underline underline-offset-2 hover:text-sentimi-deep transition-colors font-body"
          >
            {t('sn.skip')}
          </button>
        </div>
      </div>
    </div>
  )
}
