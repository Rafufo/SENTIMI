/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sentimi: {
          // Core brand palette
          deep:    '#0D1B2A',   // Blu Profondo — testo scuro su sfondo chiaro / bg admin
          teal:    '#0B6B6B',   // Teal — CTA primario
          corallo: '#C8847F',   // Rosa Corallo — CTA secondario / calore
          oro:     '#C6A165',   // Oro Caldo — accenti e titoli dorati
          sabbia:  '#E8DFD2',   // Sabbia — sfondo secondario visitatore
          bg:      '#FAF6F0',   // Avorio Caldo — sfondo primario visitatore

          // Alias retrocompatibili (codice esistente)
          dark:    '#0D1B2A',   // = deep  (admin bg)
          mid:     '#132030',   // admin surface
          panel:   '#0F2A3C',   // admin card bg
          accent:  '#0B6B6B',   // = teal  (sostituisce il rosso)
          gold:    '#C6A165',   // = oro
          muted:   '#7A8FAA',   // testo attenuato (funziona su chiaro e scuro)
          light:   '#FAF6F0',   // testo chiaro (admin su dark) / avorio

          // Colori emozioni
          quiete:   '#6B8FA0',
          merav:    '#E8941F',
          tensione: '#B83A30',
          apertura: '#2A9A5A',
          malinc:   '#7B42A8',
          curio:    '#2478B0',
        },
      },
      fontFamily: {
        sans:   ['"Poppins"', 'system-ui', 'sans-serif'],  // UI, titoli, bottoni
        body:   ['"Lato"', 'system-ui', 'sans-serif'],     // corpo testo
        serif:  ['"Poppins"', 'Georgia', 'serif'],          // alias semantico per titoli
      },
      backgroundImage: {
        'sentimi-gradient':      'linear-gradient(135deg, #0D1B2A 0%, #132030 60%, #163545 100%)',
        'sentimi-gradient-warm': 'linear-gradient(160deg, #FAF6F0 0%, #EDE5D8 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in':    'fadeIn 0.5s ease-in-out',
        'slide-up':   'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
