import { QRCodeSVG } from 'qrcode.react'
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'

interface Props {
  value: string
  label?: string
  size?: number
  showCopyCode?: boolean
  code?: string
}

export default function QRGenerator({ value, label, size = 200, showCopyCode, code }: Props) {
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    if (!code) return
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="bg-white p-4 rounded-2xl shadow-xl">
        <QRCodeSVG
          value={value}
          size={size}
          bgColor="#ffffff"
          fgColor="#1a1a2e"
          level="H"
          includeMargin={false}
        />
      </div>

      {label && (
        <p className="text-sentimi-muted text-sm text-center">{label}</p>
      )}

      {showCopyCode && code && (
        <button
          onClick={copyCode}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm"
        >
          {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} className="text-sentimi-muted" />}
          <span className="font-mono tracking-widest text-lg text-sentimi-gold">{code}</span>
          <span className="text-sentimi-muted text-xs">{copied ? 'Copiato!' : 'Copia codice'}</span>
        </button>
      )}
    </div>
  )
}
