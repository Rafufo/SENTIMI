import clsx from 'clsx'

interface Props {
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: React.ReactNode
  className?: string
}

export default function FormField({ label, required, error, hint, children, className }: Props) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      <label className="block text-sm text-sentimi-light font-sans">
        {label}
        {required && <span className="text-sentimi-accent ml-1">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-sentimi-muted text-xs">{hint}</p>}
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  )
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx('sentimi-input', props.className)} />
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} rows={props.rows ?? 3} className={clsx('sentimi-input resize-none', props.className)} />
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={clsx(
      'sentimi-input appearance-none bg-sentimi-dark/50 cursor-pointer',
      props.className
    )} />
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <div
        onClick={() => onChange(!checked)}
        className={clsx(
          'w-11 h-6 rounded-full transition-colors relative flex-shrink-0',
          checked ? 'bg-sentimi-accent' : 'bg-white/10'
        )}
      >
        <div className={clsx(
          'absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1'
        )} />
      </div>
      <span className="text-sm text-sentimi-light">{label}</span>
    </label>
  )
}
