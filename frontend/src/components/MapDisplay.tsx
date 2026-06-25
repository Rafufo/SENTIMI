import type { PathStep } from '@/types'
import clsx from 'clsx'
import { MapPin, CheckCircle } from 'lucide-react'

interface Props {
  steps: PathStep[]
  currentIndex: number
  onStepClick?: (index: number) => void
}

export default function MapDisplay({ steps, currentIndex, onStepClick }: Props) {
  return (
    <div className="space-y-2">
      <h3 className="text-sentimi-muted text-xs uppercase tracking-widest mb-3">Mappa del percorso</h3>

      <div className="relative">
        {/* Connecting line */}
        <div className="absolute left-5 top-6 bottom-6 w-px bg-white/10" />

        <div className="space-y-3">
          {steps.map((step, idx) => {
            const isDone = idx < currentIndex
            const isCurrent = idx === currentIndex
            const isFuture = idx > currentIndex

            return (
              <button
                key={step.id}
                onClick={() => onStepClick?.(idx)}
                disabled={isFuture}
                className={clsx(
                  'relative flex items-start gap-4 w-full text-left p-3 rounded-xl transition-all',
                  isCurrent && 'bg-sentimi-accent/10 border border-sentimi-accent/30',
                  isDone && 'opacity-60',
                  isFuture && 'opacity-30 cursor-default',
                  !isFuture && !isCurrent && 'hover:bg-white/5'
                )}
              >
                {/* Step indicator */}
                <div className="flex-shrink-0 z-10 mt-0.5">
                  {isDone ? (
                    <CheckCircle size={20} className="text-green-400" />
                  ) : isCurrent ? (
                    <div className="w-5 h-5 rounded-full bg-sentimi-accent flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-white/20 flex items-center justify-center">
                      <span className="text-[10px] text-sentimi-muted">{idx + 1}</span>
                    </div>
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {isCurrent && <MapPin size={12} className="text-sentimi-accent flex-shrink-0" />}
                    <span className={clsx(
                      'text-sm font-sans truncate',
                      isCurrent ? 'text-sentimi-light font-medium' : 'text-sentimi-muted'
                    )}>
                      {step.work?.title ?? `Tappa ${idx + 1}`}
                    </span>
                  </div>
                  {isCurrent && step.instruction && (
                    <p className="text-xs text-sentimi-muted mt-0.5 line-clamp-2">{step.instruction}</p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
