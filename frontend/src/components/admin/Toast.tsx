import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { useToastStore } from '@/store/sessionStore'
import clsx from 'clsx'

const ICONS = {
  success: CheckCircle,
  error:   AlertCircle,
  info:    Info,
}

const STYLES = {
  success: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
  error:   'bg-red-500/15 border-red-500/30 text-red-300',
  info:    'bg-sentimi-accent/15 border-sentimi-accent/30 text-sentimi-accent',
}

export default function ToastContainer() {
  const { toasts, remove } = useToastStore()

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const Icon = ICONS[t.type]
        return (
          <div
            key={t.id}
            className={clsx(
              'flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm',
              'pointer-events-auto animate-slide-up',
              'max-w-sm backdrop-blur-sm',
              STYLES[t.type]
            )}
          >
            <Icon size={16} className="flex-shrink-0 mt-0.5" />
            <span className="flex-1">{t.message}</span>
            <button onClick={() => remove(t.id)} className="flex-shrink-0 opacity-60 hover:opacity-100">
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
