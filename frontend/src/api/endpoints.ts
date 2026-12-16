import api from './client'
import type {
  Place, SoloSessionStart, QuestionnaireAnswer, SoloPathResponse,
  LiveSession, LiveAggregate, LiveMode, LivePlaceOption, LiveReport, ParticipantSession, AiResponse, AuthUser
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
  options: (mode: LiveMode) =>
    api.get<{ places: LivePlaceOption[] }>('/live-sessions/options', { params: { mode } }),
  createSession: (placeId: number, title: string, pathId: number, mode: LiveMode) =>
    api.post<LiveSession>('/live-sessions', { place_id: placeId, title, path_id: pathId, mode }),
  getStaffSession: (id: number) => api.get<LiveSession>(`/live-sessions/${id}/staff`),
  getSession: (code: string, token?: string) =>
    api.get<ParticipantSession>(`/live-sessions/${encodeURIComponent(code)}`,
      token ? { headers: { 'X-Participant-Token': token } } : undefined),
  join: (code: string) => api.post<{ participant_token: string; session_id: number; session_title: string }>
    (`/live-sessions/${encodeURIComponent(code)}/join`),
  sendAnswers: (code: string, token: string, answers: QuestionnaireAnswer[]) =>
    api.post(`/live-sessions/${encodeURIComponent(code)}/answers`, { participant_token: token, answers }),
  getAggregate: (id: number) => api.get<LiveAggregate>(`/live-sessions/${id}/aggregate`),
  start: (id: number) => api.post<LiveSession>(`/live-sessions/${id}/start`),
  nextStep: (id: number, expectedStepIndex: number) =>
    api.post<LiveSession>(`/live-sessions/${id}/next-step`, { expected_step_index: expectedStepIndex }),
  activateTrigger: (id: number, triggerId: number) =>
    api.post<{ instruction_for_guide?: string; item: { name: string; safety_notes?: string } }>
      (`/live-sessions/${id}/trigger/${triggerId}`),
  close: (id: number) => api.post<LiveSession>(`/live-sessions/${id}/close`),
  getReport: (id: number) => api.get<LiveReport>(`/live-sessions/${id}/report`),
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
  approveNarration: (workId: number, narrationId: number, revision: string) =>
    api.post(`/admin/works/${workId}/narrations/${narrationId}/approve`, { revision }),
  updateNarration: (workId: number, narrationId: number, data: Partial<NarrationStatus>) =>
    api.put<NarrationStatus>(`/admin/works/${workId}/narrations/${narrationId}`, data),
}

export interface NarrationStatus {
  id: number
  language: string
  revision: string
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
