// ============================================================
// SENTIMI — Tipi TypeScript condivisi
// ============================================================

export type Language = 'it' | 'en' | 'fr' | 'de' | 'es'

export type EmotionName = 'quiete' | 'meraviglia' | 'tensione' | 'apertura' | 'malinconia' | 'curiosità'

export interface Emotion {
  id: number
  name: EmotionName | string
  axis?: string
  color: string
  description?: string
  safe_copy?: string
  sort_order?: number
}

export interface Place {
  id: number
  name: string
  type: string
  description?: string
  address?: string
  access_rules?: string
  cover_image?: string
}

export interface Room {
  id: number
  place_id: number
  name: string
  description?: string
  map_x?: number
  map_y?: number
  floor?: number
  image_path?: string
}

export interface WorkDetail {
  id: number
  work_id: number
  title: string
  description: string
  observation_prompt?: string
  audio_path?: string
  audio_transcription?: string
  emotion_tags?: string[]
}

export interface Work {
  id: number
  place_id: number
  room_id?: number
  room_name?: string
  room_floor?: string | number
  title: string
  author?: string
  period?: string
  description?: string
  image_path?: string
  visibility_notes?: string
  details?: WorkDetail[]
}

export interface SensoryTrigger {
  trigger_mode: 'manual' | 'assisted' | 'automatic_future'
  instruction_for_guide?: string
  item?: {
    name: string
    type: string
    description?: string
    safety_notes?: string
  }
}

export interface PathStep {
  id: number
  order_index: number
  emotion_name?: string
  instruction?: string
  question?: string
  gesture?: string
  work?: Work
  detail?: WorkDetail
  sensory_trigger?: SensoryTrigger
  sensory_trigger_id?: number
  narration?: AiNarration
}

export interface Path {
  id: number
  place_id: number
  title: string
  target_direction?: string
  duration_minutes: number
  steps: PathStep[]
}

// --- Solo session ---

export interface QuestionnaireAnswer {
  question_id: number
  emotion_tag: string
  answer_value: string
  intensity: number
}

export interface SoloSessionStart {
  session_token: string
  place: { id: number; name: string }
}

export interface SoloPathResponse {
  path: Path
  dominant_emotion?: Emotion
}

// --- Live session ---

export type LeaderType = 'group_leader' | 'internal_guide'
export type LiveMode = 'group' | 'guide'
export type SessionStatus = 'draft' | 'active' | 'closed'

export interface LiveSession {
  id: number
  title: string
  status: SessionStatus
  access_code: string
  duration_minutes: number
  place: { id: number; name: string }
  started_at?: string
  participant_count: number
  path?: Path
  current_step_index: number
  current_step_cursor: number
}

export interface LivePlaceOption {
  id: number
  name: string
  paths: (Pick<Path, 'id' | 'title' | 'duration_minutes' | 'target_direction'> & { steps_count: number; approved_steps: number })[]
}

export interface ParticipantSession {
  title: string
  status: SessionStatus
  place: { id: number; name: string }
  current_step_index?: number
  step_count?: number
  current_step?: Pick<PathStep, 'work' | 'question' | 'narration'> | null
}

export interface LiveReport {
  participant_count: number
  emotion_distribution: Record<string, { count: number; avg_intensity: number }>
  dominant_emotion?: Pick<Emotion, 'name' | 'safe_copy'> | null
}

export interface LiveAggregate {
  participant_count: number
  aggregate: Record<string, number> | null
  dominant_emotion?: Emotion | null
}

// --- AI ---

export interface AiNarration {
  title: string
  intro: string
  observation_detail: string
  guide_question: string
  gesture: string
  audio_text: string
  safety_note?: string
  audio_url?: string | null
}

export interface AiResponse {
  output: string
  parsed?: AiNarration
  is_fallback: boolean
  model?: string
}

// --- Auth ---

export type UserRole = 'admin' | 'curator' | 'internal_guide' | 'group_leader'

export interface AuthUser {
  id: number
  name: string
  email: string
  roles: UserRole[]
  place_id?: number | null
}
