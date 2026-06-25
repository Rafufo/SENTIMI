import type { LucideIcon } from 'lucide-react'
import { Plus } from 'lucide-react'

interface Props {
  title: string
  subtitle?: string
  icon?: LucideIcon
  onAdd?: () => void
  addLabel?: string
}

export default function PageHeader({ title, subtitle, icon: Icon, onAdd, addLabel = 'Aggiungi' }: Props) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-sentimi-accent/10 flex items-center justify-center">
            <Icon size={18} className="text-sentimi-accent" />
          </div>
        )}
        <div>
          <h1 className="font-serif text-2xl text-sentimi-light">{title}</h1>
          {subtitle && <p className="text-sentimi-muted text-sm">{subtitle}</p>}
        </div>
      </div>
      {onAdd && (
        <button onClick={onAdd} className="sentimi-btn-primary flex items-center gap-2 !py-2.5 !px-4 text-sm">
          <Plus size={16} />
          {addLabel}
        </button>
      )}
    </div>
  )
}
