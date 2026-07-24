import type { AiNarration } from '@/types'
import { Hand, HelpCircle, Sparkles, Bot } from 'lucide-react'
import clsx from 'clsx'
import { useT } from '@/i18n'

interface Props {
  narration: AiNarration
  isFallback?: boolean
  className?: string
}

export default function NarrationCard({ narration, isFallback, className }: Props) {
  const t = useT()
  return (
    <div className={clsx('space-y-4', className)}>
      {/* Indicatore AI — disclosure avvenuta nel banner GDPR (EU AI Act art. 50) */}
      {isFallback ? (
        <div className="text-xs text-sentimi-muted bg-sentimi-sabbia/50 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
          <Sparkles size={12} />
          <span>{t('wp.aiUnavailable')}</span>
        </div>
      ) : (
        <div className="inline-flex items-center gap-1 text-sentimi-teal/50" title="Testo generato da intelligenza artificiale (EU AI Act art. 50)">
          <Bot size={11} />
          <span className="text-[10px] font-body">AI</span>
        </div>
      )}

      {narration.title && (
        <h2 className="font-sans font-bold text-2xl text-sentimi-deep">{narration.title}</h2>
      )}

      {narration.intro && (
        <p className="font-body text-sentimi-deep/80 text-lg leading-relaxed italic">
          {narration.intro}
        </p>
      )}

      {narration.observation_detail && (
        <div className="sentimi-card border-l-2 border-sentimi-teal/50 pl-4">
          <p className="text-sentimi-deep/75 text-sm leading-relaxed font-body">
            {narration.observation_detail}
          </p>
        </div>
      )}

      {narration.guide_question && (
        <div className="flex items-start gap-3 bg-sentimi-teal/5 border border-sentimi-teal/20 rounded-xl p-3">
          <HelpCircle size={16} className="text-sentimi-teal flex-shrink-0 mt-0.5" />
          <p className="text-sentimi-deep text-sm font-sans font-medium italic">
            {narration.guide_question}
          </p>
        </div>
      )}

      {narration.gesture && (
        <div className="flex items-start gap-3 bg-sentimi-sabbia/40 rounded-xl p-3">
          <Hand size={16} className="text-sentimi-oro flex-shrink-0 mt-0.5" />
          <p className="text-sentimi-deep/70 text-sm font-body">{narration.gesture}</p>
        </div>
      )}

      {narration.safety_note && (
        <p className="text-sentimi-muted text-xs italic border-t border-sentimi-sabbia pt-2 font-body">
          {narration.safety_note}
        </p>
      )}
    </div>
  )
}
