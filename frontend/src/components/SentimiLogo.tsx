import { useState } from 'react'
import clsx from 'clsx'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  dark?: boolean // true = testo chiaro (admin su sfondo scuro)
}

// ── Mark SVG di fallback (usata se /logo.png non esiste ancora) ─────────────
function LogoMark({ width, dark }: { width: number; dark: boolean }) {
  const h = Math.round(width * 0.82)

  // Barre: [x_left, y_top, y_bottom, color]
  const bars: [number, number, number, string][] = [
    [7,  27, 42, '#0B6B6B'],
    [16, 18, 53, '#1a607a'],
    [25, 12, 59, '#1a3a68'],
    [34, 9,  63, '#1a2050'],
    [43, 8,  64, '#0D1B2A'],
    [52, 9,  63, '#2a1848'],
    [61, 12, 60, '#5a2868'],
    [70, 18, 55, '#8a4868'],
    [79, 27, 47, '#b86068'],
    [88, 38, 39, '#C8847F'],
  ]

  return (
    <svg
      width={width}
      height={h}
      viewBox="0 0 120 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Barre waveform — lato sinistro cuore */}
      {bars.map(([x, yt, yb, color], i) => (
        <rect key={i} x={x} y={yt} width={7} height={yb - yt} rx={3.5} fill={color} />
      ))}

      {/* Curva oro — lato destro cuore */}
      <path
        d="M 97 10 C 108 -4, 145 10, 145 42 C 145 72, 108 94, 88 100"
        stroke="#C6A165"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Capitello ionico — motivo architettonico, sottile */}
      <g opacity={dark ? 0.45 : 0.28} transform="translate(122, 42)">
        <path
          d="M 0 -14 C 9 -14, 13 -8, 10 -2 C 8 4, 2 6, -1 2 C -4 -1, -3 -5, 0 -5"
          fill="none"
          stroke="#C6A165"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="-4" y="2" width="3.5" height="14" rx="1" fill="#C6A165" />
        <rect x="1"  y="2" width="3.5" height="14" rx="1" fill="#C6A165" />
        <rect x="-6" y="16" width="12" height="2" rx="1" fill="#C6A165" />
      </g>
    </svg>
  )
}

// ── Componente principale ────────────────────────────────────────────────────
export default function SentimiLogo({ size = 'md', className, dark = false }: Props) {
  const [imgFailed, setImgFailed] = useState(false)

  const imgWidth  = { sm: 100, md: 150, lg: 220 }
  const markWidth = { sm: 46, md: 68, lg: 104 }
  const textSize  = { sm: 'text-xl', md: 'text-3xl', lg: 'text-[2.8rem]' }
  const subSize   = { sm: 'text-[8px]', md: 'text-[10px]', lg: 'text-[13px]' }
  const headingCol = dark ? 'text-sentimi-light' : 'text-sentimi-deep'

  // Usa il logo PNG reale se esiste, altrimenti mostra il componente SVG+testo
  if (!imgFailed) {
    return (
      <div className={clsx('flex flex-col items-center select-none', className)}>
        <img
          src="/logo.png"
          alt="SENTIMI — Il museo che ti ascolta"
          width={imgWidth[size]}
          className="object-contain"
          onError={() => setImgFailed(true)}
          draggable={false}
        />
      </div>
    )
  }

  // Fallback: SVG approssimato + testo
  return (
    <div className={clsx('flex flex-col items-center select-none', className)}>
      <LogoMark width={markWidth[size]} dark={dark} />
      <span
        className={clsx(
          'font-sans font-bold tracking-[0.22em] mt-1 leading-none',
          textSize[size],
          headingCol,
        )}
      >
        SENTIMI
      </span>
      <span className={clsx('font-body tracking-[0.28em] text-sentimi-oro uppercase', subSize[size])}>
        Il museo che ti ascolta
      </span>
    </div>
  )
}
