import clsx from 'clsx'

interface EmotionOption {
  value: string
  label: string
  color: string
  icon?: string
}

interface Props {
  question: string
  options: EmotionOption[]
  value?: string
  intensity?: number
  onChange: (value: string, intensity: number) => void
}

export default function EmotionSlider({ question, options, value, intensity = 3, onChange }: Props) {
  const selected = options.find((o) => o.value === value)

  return (
    <div className="space-y-4">
      <p className="font-sans font-semibold text-sentimi-deep text-lg leading-snug">{question}</p>

      {/* Emotion chips */}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value, intensity)}
            className={clsx(
              'px-4 py-2 rounded-full text-sm font-sans border-2 transition-all duration-200',
              value === opt.value
                ? 'text-white border-transparent scale-105 shadow-md'
                : 'border-sentimi-sabbia text-sentimi-muted hover:border-sentimi-teal/30 hover:text-sentimi-deep bg-white',
            )}
            style={value === opt.value ? { backgroundColor: opt.color, borderColor: opt.color } : {}}
          >
            {opt.icon && <span className="mr-1">{opt.icon}</span>}
            {opt.label}
          </button>
        ))}
      </div>

      {/* Intensity slider */}
      {value && (
        <div className="space-y-2 animate-fade-in">
          <div className="flex justify-between text-xs text-sentimi-muted font-body">
            <span>Lieve</span>
            <span style={{ color: selected?.color }}>Intensità: {intensity}/5</span>
            <span>Intensa</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={intensity}
            onChange={(e) => onChange(value, parseInt(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: selected?.color }}
          />
        </div>
      )}
    </div>
  )
}
