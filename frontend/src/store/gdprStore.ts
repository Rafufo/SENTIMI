import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface GdprConsents {
  necessary: true        // sempre true, non modificabile
  analytics: boolean     // dati aggregati anonimi sull'uso
  ai_processing: boolean // elaborazione testo da AI
}

interface GdprState {
  decided: boolean         // l'utente ha già preso una decisione
  consents: GdprConsents
  acceptAll: () => void
  rejectOptional: () => void
  setConsents: (consents: Partial<GdprConsents>) => void
  reset: () => void        // per testing / diritto di oblio
}

const DEFAULTS: GdprConsents = {
  necessary: true,
  analytics: false,
  ai_processing: false,
}

export const useGdprStore = create<GdprState>()(
  persist(
    (set) => ({
      decided: false,
      consents: DEFAULTS,

      acceptAll: () =>
        set({
          decided: true,
          consents: { necessary: true, analytics: true, ai_processing: true },
        }),

      rejectOptional: () =>
        set({
          decided: true,
          consents: { necessary: true, analytics: false, ai_processing: false },
        }),

      setConsents: (partial) =>
        set((s) => ({
          decided: true,
          consents: { ...s.consents, ...partial, necessary: true },
        })),

      reset: () =>
        set({ decided: false, consents: DEFAULTS }),
    }),
    { name: 'sentimi-gdpr' },
  ),
)
