import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Emotion, Language, Path, SoloSessionStart } from '@/types'

interface SoloState {
  token: string | null
  placeId: number | null
  placeName: string | null
  language: Language
  durationMinutes: number
  dominantEmotion: Emotion | null
  path: Path | null
  currentStepIndex: number
  finalWord: string | null
  completed: boolean
}

interface SoloActions {
  initSession: (data: SoloSessionStart, language: Language, duration: number) => void
  setEmotion: (emotion: Emotion) => void
  setPath: (path: Path) => void
  advanceStep: () => void
  setFinalWord: (word: string) => void
  completeSession: () => void
  resetSolo: () => void
}

const defaultSolo: SoloState = {
  token: null,
  placeId: null,
  placeName: null,
  language: 'it',
  durationMinutes: 30,
  dominantEmotion: null,
  path: null,
  currentStepIndex: 0,
  finalWord: null,
  completed: false,
}

export const useSoloStore = create<SoloState & SoloActions>()(
  persist(
    (set, _get) => ({
      ...defaultSolo,

      initSession: (data, language, duration) => set({
        token: data.session_token,
        placeId: data.place.id,
        placeName: data.place.name,
        language,
        durationMinutes: duration,
        dominantEmotion: null,
        path: null,
        currentStepIndex: 0,
        finalWord: null,
        completed: false,
      }),

      setEmotion: (emotion) => set({ dominantEmotion: emotion }),
      setPath: (path) => set({ path }),

      advanceStep: () => set((s) => ({
        currentStepIndex: Math.min(s.currentStepIndex + 1, (s.path?.steps.length ?? 1) - 1),
      })),

      setFinalWord: (word) => set({ finalWord: word }),

      completeSession: () => set({ completed: true }),

      resetSolo: () => set(defaultSolo),
    }),
    { name: 'sentimi-solo-session' }
  )
)

// --- Live participant store ---

interface LiveParticipantState {
  sessionId: number | null
  sessionCode: string | null
  sessionTitle: string | null
  participantToken: string | null
  hasAnswered: boolean
}

interface LiveParticipantActions {
  join: (sessionId: number, code: string, title: string, token: string) => void
  markAnswered: () => void
  resetLive: () => void
}

export const useLiveParticipantStore = create<LiveParticipantState & LiveParticipantActions>()(
  persist(
    (set) => ({
      sessionId: null,
      sessionCode: null,
      sessionTitle: null,
      participantToken: null,
      hasAnswered: false,

      join: (sessionId, code, title, token) => set({
        sessionId, sessionCode: code, sessionTitle: title, participantToken: token, hasAnswered: false,
      }),

      markAnswered: () => set({ hasAnswered: true }),
      resetLive: () => set({ sessionId: null, sessionCode: null, sessionTitle: null, participantToken: null, hasAnswered: false }),
    }),
    { name: 'sentimi-live-participant' }
  )
)

// --- Toast store ---

export type ToastType = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  message: string
  type: ToastType
}

interface ToastState {
  toasts: ToastItem[]
  add: (message: string, type?: ToastType) => void
  remove: (id: number) => void
}

let _toastId = 0

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  add: (message, type = 'info') => {
    const id = ++_toastId
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500)
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

// --- Auth store ---

import type { AuthUser } from '@/types'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
}

interface AuthActions {
  login: (user: AuthUser, token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => {
        localStorage.setItem('sentimi_token', token)
        set({ user, token, isAuthenticated: true })
      },

      logout: () => {
        localStorage.removeItem('sentimi_token')
        set({ user: null, token: null, isAuthenticated: false })
      },
    }),
    { name: 'sentimi-auth' }
  )
)
