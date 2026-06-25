import clsx from 'clsx'

interface Props {
  message?: string
  className?: string
}

export default function LoadingSpinner({ message, className }: Props) {
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3 py-8', className)}>
      <div className="w-10 h-10 rounded-full border-2 border-sentimi-teal/25 border-t-sentimi-teal animate-spin" />
      {message && <p className="text-sentimi-muted text-sm font-body">{message}</p>}
    </div>
  )
}
