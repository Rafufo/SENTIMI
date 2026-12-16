import { useState } from 'react'
import { Route, CheckCircle, Plus, GripVertical, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Select, Toggle } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'
import api from '@/api/client'

interface Path {
  id: number
  place_id: number
  title: string
  target_direction?: string
  duration_minutes: number
  audience_type: string
  visit_mode?: 'solo' | 'group' | 'guide' | null
  start_emotion_id?: number | null
  is_template: boolean
  is_validated: boolean
  is_active: boolean
}

interface PathStep {
  id?: number
  order_index: number
  work_id?: number | null
  detail_id?: number | null
  emotion_name?: string | null
  instruction?: string
  question?: string
  gesture?: string
}

interface Place { id: number; name: string }
interface Work  { id: number; title: string; place_id: number }
interface Emotion { id: number; name: string }

const EMPTY_PATH: Omit<Path, 'id'> = {
  place_id: 0, title: '', target_direction: '', duration_minutes: 30,
  audience_type: 'general', visit_mode: 'solo', is_template: false, is_validated: false, is_active: true,
}

export default function PathsPage() {
  const { data, loading, create, update, remove } = useAdminResource<Path>({ url: '/admin/paths' })
  const { data: places } = useAdminResource<Place>({ url: '/admin/places' })
  const { data: works }  = useAdminResource<Work>({ url: '/admin/works' })
  const { data: emotions } = useAdminResource<Emotion>({ url: '/admin/emotions' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Path | null>(null)
  const [form, setForm] = useState<Omit<Path, 'id'>>(EMPTY_PATH)
  const [steps, setSteps] = useState<PathStep[]>([])
  const [saving, setSaving] = useState(false)
  const [stepsExpanded, setStepsExpanded] = useState(true)
  const [saveError, setSaveError] = useState('')

  const openCreate = () => { setEditing(null); setForm(EMPTY_PATH); setSteps([]); setSaveError(''); setModalOpen(true) }
  const openEdit = async (p: Path) => {
    setEditing(p)
    setSaveError('')
    setForm({ place_id: p.place_id, title: p.title, target_direction: p.target_direction ?? '', duration_minutes: p.duration_minutes, audience_type: p.audience_type, visit_mode: p.visit_mode ?? null, start_emotion_id: p.start_emotion_id ?? null, is_template: p.is_template, is_validated: p.is_validated, is_active: p.is_active })
    try {
      const res = await api.get(`/admin/paths/${p.id}`)
      setSteps((res.data.steps ?? []).map((s: PathStep) => ({ ...s })))
    } catch { setSaveError('Impossibile caricare le tappe.'); return }
    setModalOpen(true)
  }

  const addStep = () => setSteps([...steps, { order_index: steps.length, instruction: '', question: '', gesture: '' }])
  const removeStep = (i: number) => {
    setSteps(steps.filter((_, idx) => idx !== i).map((s, idx) => ({ ...s, order_index: idx })))
  }
  const updateStep = (i: number, patch: Partial<PathStep>) => setSteps(steps.map((s, idx) => idx === i ? { ...s, ...patch } : s))

  const handleSave = async () => {
    setSaving(true)
    setSaveError('')
    try {
      const payload = { ...form, steps }
      const saved = editing ? await update(editing.id, payload) : await create(payload)
      if (saved) setModalOpen(false)
      else setSaveError('Percorso non salvato. Controlla la sede e le opere di ogni tappa.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6">
      <PageHeader title="Percorsi" subtitle="Sequenze di tappe con obiettivo emotivo" icon={Route} onAdd={openCreate} addLabel="Nuovo percorso" />

      {saveError && !modalOpen && <p role="alert" className="text-red-400">{saveError}</p>}
      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'title', label: 'Titolo' },
          { key: 'visit_mode', label: 'Uso', render: (p) => p.visit_mode === 'group' ? 'Gruppo' : p.visit_mode === 'guide' ? 'Guida' : 'Individuale' },
          { key: 'target_direction', label: 'Direzione', className: 'text-sentimi-muted text-xs italic' },
          { key: 'duration_minutes', label: 'Durata', render: (p) => <span className="text-sentimi-muted text-xs">{p.duration_minutes}'</span> },
          { key: 'is_template', label: 'Template', render: (p) => p.is_template ? <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">Template</span> : null },
          { key: 'is_validated', label: 'Validato', render: (p) => p.is_validated ? <CheckCircle size={16} className="text-green-400" /> : <span className="text-xs text-yellow-500">In attesa</span> },
        ]}
        onEdit={openEdit}
        onDelete={(p) => remove(p.id)}
      />

      <Modal open={modalOpen} title={editing ? 'Modifica percorso' : 'Nuovo percorso'} onClose={() => setModalOpen(false)} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Luogo" required>
              <Select disabled={!!editing} value={form.place_id} onChange={(e) => { setForm({ ...form, place_id: Number(e.target.value) }); setSteps([]) }}>
                <option value={0} className="bg-sentimi-dark">-- Seleziona --</option>
                {places.map((p) => <option key={p.id} value={p.id} className="bg-sentimi-dark">{p.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Titolo" required>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Direzione emotiva" hint="es. tensione→quiete">
              <Input value={form.target_direction ?? ''} onChange={(e) => setForm({ ...form, target_direction: e.target.value })} />
            </FormField>
            <FormField label="Durata (minuti)">
              <Input type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })} min={10} />
            </FormField>
          </div>

          <FormField label="Uso del percorso">
            <Select value={form.visit_mode ?? ''} onChange={(e) => setForm({ ...form, visit_mode: (e.target.value || null) as Path['visit_mode'] })}>
              <option value="">Preesistente</option><option value="solo">Individuale</option>
              <option value="group">Capogruppo</option><option value="guide">Guida interna</option>
            </Select>
          </FormField>
          <FormField label="Emozione iniziale">
            <Select value={form.start_emotion_id ?? ''} onChange={(e) => setForm({ ...form, start_emotion_id: Number(e.target.value) || null })}>
              <option value="">Libera</option>
              {emotions.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Tipo pubblico">
            <Select value={form.audience_type} onChange={(e) => setForm({ ...form, audience_type: e.target.value })}>
              {['general','school','family','corporate'].map((t) => <option key={t} value={t} className="bg-sentimi-dark capitalize">{t}</option>)}
            </Select>
          </FormField>

          <div className="flex gap-6 flex-wrap">
            <Toggle checked={form.is_template} onChange={(v) => setForm({ ...form, is_template: v })} label="Percorso template" />
            <Toggle checked={form.is_validated} onChange={(v) => setForm({ ...form, is_validated: v })} label="Validato" />
            <Toggle checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} label="Attivo" />
          </div>

          {/* Steps editor */}
          <div className="border-t border-white/10 pt-4">
            <button
              onClick={() => setStepsExpanded(!stepsExpanded)}
              className="flex items-center justify-between w-full text-sentimi-light font-sans text-sm mb-3"
            >
              <span className="font-medium">Tappe ({steps.length})</span>
              {stepsExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {stepsExpanded && (
              <div className="space-y-3">
                {steps.map((step, i) => (
                  <div key={i} className="sentimi-card !p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <GripVertical size={14} className="text-sentimi-muted flex-shrink-0" />
                      <span className="text-sentimi-muted text-xs font-sans w-6">{i + 1}.</span>
                      <Select value={step.work_id ?? ''} onChange={(e) => updateStep(i, { work_id: Number(e.target.value) || null, detail_id: null })} className="flex-1 !py-1.5 text-xs">
                        <option value="" className="bg-sentimi-dark">-- Opera --</option>
                        {works.filter((w) => w.place_id === form.place_id).map((w) => <option key={w.id} value={w.id} className="bg-sentimi-dark">{w.title}</option>)}
                      </Select>
                      <button onClick={() => removeStep(i)} className="text-sentimi-muted hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <Select aria-label="Variante narrativa" value={step.emotion_name ?? ''} onChange={(e) => updateStep(i, { emotion_name: e.target.value || null })}>
                      <option value="">Variante di base</option>
                      {emotions.map((e) => <option key={e.id} value={e.name}>{e.name}</option>)}
                    </Select>
                    <Input placeholder="Istruzione per chi conduce" value={step.instruction ?? ''} onChange={(e) => updateStep(i, { instruction: e.target.value })} className="!py-1.5 text-xs" />
                    <Input placeholder="Domanda guida" value={step.question ?? ''} onChange={(e) => updateStep(i, { question: e.target.value })} className="!py-1.5 text-xs" />
                    <Input placeholder="Gesto suggerito" value={step.gesture ?? ''} onChange={(e) => updateStep(i, { gesture: e.target.value })} className="!py-1.5 text-xs" />
                  </div>
                ))}

                <button onClick={addStep} className="flex items-center gap-2 text-sentimi-muted text-sm hover:text-sentimi-accent transition-colors py-2">
                  <Plus size={14} />
                  Aggiungi tappa
                </button>
              </div>
            )}
          </div>

          {saveError && <p role="alert" className="text-sm text-red-400">{saveError}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.title || !form.place_id}
              className="sentimi-btn-primary flex-1 disabled:opacity-40">{saving ? 'Salvataggio...' : 'Salva'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
