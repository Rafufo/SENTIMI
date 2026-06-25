import { useEffect, useRef, useState } from 'react'
import { Timer } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  durationMinutes: number
  startedAt?: string | null   // ISO string — se presente, calcola il tempo reale trascorso
  running?: boolean
  className?: string
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function SessionTimer({ durationMinutes, startedAt, running = true, className }: Props) {
  const totalSeconds = durationMinutes * 60

  const elapsed = () => {
    if (!startedAt) return 0
    return Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)
  }

  const [seconds, setSeconds] = useState(elapsed)
  const ref = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!running) {
      if (ref.current) clearInterval(ref.current)
      return
    }
    setSeconds(elapsed())
    ref.current = setInterval(() => setSeconds(elapsed()), 1000)
    return () => { if (ref.current) clearInterval(ref.current) }
  }, [running, startedAt])

  const remaining = Math.max(0, totalSeconds - seconds)
  const pct        = Math.min(100, (seconds / totalSeconds) * 100)
  const isWarning  = remaining <= 300 && remaining > 0   // ultimi 5 minuti
  const isExpired  = remaining === 0

  const hh = Math.floor(remaining / 3600)
  const mm = Math.floor((remaining % 3600) / 60)
  const ss = remaining % 60

  const timeStr = hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`

  return (
    <div className={clsx('sentimi-card space-y-3', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer size={15} className={clsx(
            isExpired  ? 'text-red-400' :
            isWarning  ? 'text-sentimi-gold' :
                         'text-sentimi-accent'
          )} />
          <span className="text-sentimi-muted text-xs uppercase tracking-widest">Tempo rimanente</span>
        </div>
        <span className={clsx(
          'font-mono text-xl font-semibold tabular-nums',
          isExpired ? 'text-red-400' : isWarning ? 'text-sentimi-gold' : 'text-sentimi-light'
        )}>
          {isExpired ? 'Tempo scaduto' : timeStr}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-1000',
            isExpired ? 'bg-red-500' : isWarning ? 'bg-sentimi-gold' : 'bg-sentimi-accent'
          )}
          style={{ width: `${100 - pct}%` }}
        />
      </div>

      {isWarning && !isExpired && (
        <p className="text-sentimi-gold text-xs text-center animate-pulse-slow">
          Ultimi {Math.ceil(remaining / 60)} minuti — preparare la chiusura
        </p>
      )}
    </div>
  )
}
