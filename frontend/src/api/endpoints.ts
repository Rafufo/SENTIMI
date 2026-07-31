import api from './client'
import type {
  Place, SoloSessionStart, QuestionnaireAnswer, SoloPathResponse,
  LiveSession, LiveAggregate, AiResponse, AuthUser
} from '@/types'

// ---- Auth ----

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; user: AuthUser }>('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<AuthUser>('/auth/me'),
  // Ponte SSO da BCplatform: consuma il token-ponte, ottiene un token Sanctum normale.
  ssoConsume: (token: string) =>
    api.post<{ token: string; user: AuthUser }>('/auth/sso-consume', { token }),
}

// ---- Public ----

export const publicApi = {
  getPlace: (placeId: number) =>
    api.get<Place>(`/places/${placeId}/public`),
}

// ---- Solo ----

export const soloApi = {
  start: (placeId: number, language: string, durationMinutes: number) =>
    api.post<SoloSessionStart>('/solo/start', { place_id: placeId, language, duration_minutes: durationMinutes }),

  sendAnswers: (token: string, answers: QuestionnaireAnswer[]) =>
    api.post<{ dominant_emotion?: { id: number; name: string; safe_copy: string; color: string } }>
      (`/solo/${token}/answers`, { answers }),

  getPath: (token: string) =>
    api.get<SoloPathResponse>(`/solo/${token}/path`),

  stepDone: (token: string, stepIndex: number) =>
    api.post(`/solo/${token}/step/${stepIndex}/done`),

  storeFinal: (token: string, finalWord: string) =>
    api.post(`/solo/${token}/final`, { final_word: finalWord }),
}

// ---- Live ----

export const liveApi = {
  createSession: (placeId: number, title: string, durationMinutes: number, pathId?: number) =>
    api.post<{ session_id: number; access_code: string; title: string; status: string }>
      ('/live-sessions', { place_id: placeId, title, duration_minutes: durationMinutes, path_id: pathId }),

  getSession: (sessionCode: string) =>
    api.get<LiveSession>(`/live-sessions/${sessionCode}`),

  join: (_sessionId: number, accessCode: string) =>
    api.post<{ participant_token: string; session_id: number; session_title: string }>
      (`/live-sessions/${accessCode}/join`, {}),

  sendAnswers: (sessionCode: string, participantToken: string, answers: QuestionnaireAnswer[]) =>
    api.post(`/live-sessions/${sessionCode}/answers`, { participant_token: participantToken, answers }),

  getAggregate: (sessionId: number) =>
    api.get<LiveAggregate>(`/live-sessions/${sessionId}/aggregate`),

  start: (sessionId: number) =>
    api.post(`/live-sessions/${sessionId}/start`),

  nextStep: (sessionId: number) =>
    api.post(`/live-sessions/${sessionId}/next-step`),

  activateTrigger: (sessionId: number, triggerId: number) =>
    api.post(`/live-sessions/${sessionId}/trigger/${triggerId}`),

  close: (sessionId: number) =>
    api.post(`/live-sessions/${sessionId}/close`),

  getReport: (sessionId: number) =>
    api.get(`/live-sessions/${sessionId}/report`),
}

// ---- Admin Works ----

export const placesApi = {
  generatePaths: (placeId: number) =>
    api.post<{ message: string; status: string }>(
      `/admin/places/${placeId}/generate-paths`),
}

export const worksApi = {
  uploadImage: (workId: number, file: File) => {
    const fd = new FormData()
    fd.append('image', file)
    return api.post<{ image_path: string }>(`/admin/works/${workId}/upload-image`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  generateNarrations: (workId: number, overwrite = false, temperature?: number) =>
    api.post<{ message: string; work_id: number }>(`/admin/works/${workId}/generate-narrations`, { overwrite, temperature }),
  generateWorkTts: (workId: number) =>
    api.post<{ message: string; work_id: number; count: number }>(`/admin/works/${workId}/generate-tts`),
  narrationStatus: (workId: number) =>
    api.get<{ count: number; approved: number; narrations: NarrationStatus[] }>(`/admin/works/${workId}/narration-status`),
  approveNarration: (workId: number, narrationId: number) =>
    api.post(`/admin/works/${workId}/narrations/${narrationId}/approve`),
  updateNarration: (workId: number, narrationId: number, data: Partial<NarrationStatus>) =>
    api.put<NarrationStatus>(`/admin/works/${workId}/narrations/${narrationId}`, data),
}

export interface NarrationStatus {
  id: number
  emotion_name: string
  title: string | null
  intro: string | null
  observation_detail: string | null
  guide_question: string | null
  gesture: string | null
  audio_text: string | null
  safety_note: string | null
  audio_path: string | null
  audio_url: string | null
  model_used: string | null
  is_approved: boolean
  generated_at: string | null
}

// ---- AI ----

export const aiApi = {
  generateNarration: (workId: number, emotion?: string, language = 'it', sessionId?: number) =>
    api.post<AiResponse>('/ai/generate-narration', {
      work_id: workId, emotion, language, session_id: sessionId,
    }),

  generateFinalCard: (finalWord: string, emotion: string | undefined, placeName: string, language = 'it') =>
    api.post<AiResponse>('/ai/generate-final-card', { final_word: finalWord, emotion, place_name: placeName, language }),
}
