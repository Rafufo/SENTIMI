import { useState } from 'react'
import { BookOpen, CheckCircle } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Toggle } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'

interface WorkDetail {
  id: number
  work_id: number
  title: string
  description: string
  observation_prompt?: string
  audio_transcription?: string
  emotion_tags?: string[]
  sort_order: number
  is_validated: boolean
}

interface Work { id: number; title: string }

const EMPTY: Omit<WorkDetail, 'id'> = {
  work_id: 0, title: '', description: '', observation_prompt: '',
  audio_transcription: '', emotion_tags: [], sort_order: 0, is_validated: false,
}

export default function WorkDetailsPage() {
  const { data, loading, create, update, remove } = useAdminResource<WorkDetail>({ url: '/admin/work-details' })
  const { data: works } = useAdminResource<Work>({ url: '/admin/works' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<WorkDetail | null>(null)
  const [form, setForm] = useState<Omit<WorkDetail, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [tagsInput, setTagsInput] = useState('')

  const openCreate = () => { setEditing(null); setForm(EMPTY); setTagsInput(''); setModalOpen(true) }
  const openEdit = (d: WorkDetail) => {
    setEditing(d)
    setForm({ ...d })
    setTagsInput((d.emotion_tags ?? []).join(', '))
    setModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    const payload = { ...form, emotion_tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean) }
    if (editing) await update(editing.id, payload)
    else await create(payload)
    setSaving(false)
    setModalOpen(false)
  }

  return (
    <div className="p-6">
      <PageHeader title="Dettagli opere" subtitle="Focus narrativi, domande guida, trascrizioni audio" icon={BookOpen} onAdd={openCreate} addLabel="Nuovo dettaglio" />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'title', label: 'Titolo' },
          { key: 'work_id', label: 'Opera', render: (d) => {
            const w = works.find((w) => w.id === d.work_id)
            return <span className="text-sentimi-muted text-xs">{w?.title ?? `#${d.work_id}`}</span>
          }},
          { key: 'observation_prompt', label: 'Domanda guida', className: 'text-sentimi-muted text-xs max-w-xs truncate' },
          { key: 'is_validated', label: 'Validato', render: (d) => d.is_validated
            ? <CheckCircle size={16} className="text-green-400" />
            : <span className="text-xs text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full">In attesa</span>
          },
        ]}
        onEdit={openEdit}
        onDelete={(d) => remove(d.id)}
      />

      <Modal open={modalOpen} title={editing ? 'Modifica dettaglio' : 'Nuovo dettaglio'} onClose={() => setModalOpen(false)} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Opera" required>
              <select value={form.work_id} onChange={(e) => setForm({ ...form, work_id: Number(e.target.value) })}
                className="sentimi-input appearance-none bg-sentimi-dark/50">
                <option value={0} className="bg-sentimi-dark">-- Seleziona --</option>
                {works.map((w) => <option key={w.id} value={w.id} className="bg-sentimi-dark">{w.title}</option>)}
              </select>
            </FormField>
            <FormField label="Titolo" required>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </FormField>
          </div>

          <FormField label="Descrizione narrativa" required hint="Testo mostrato al visitatore durante la narrazione">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
          </FormField>

          <FormField label="Domanda guida all'osservazione" hint="Cosa chiedere al visitatore davanti all'opera">
            <Textarea value={form.observation_prompt ?? ''} onChange={(e) => setForm({ ...form, observation_prompt: e.target.value })} rows={2} />
          </FormField>

          <FormField label="Trascrizione audio" hint="Testo letto nell'audio (se disponibile)">
            <Textarea value={form.audio_transcription ?? ''} onChange={(e) => setForm({ ...form, audio_transcription: e.target.value })} rows={3} />
          </FormField>

          <FormField label="Tag emotivi" hint="Valori separati da virgola: quiete, meraviglia, tensione...">
            <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="quiete, meraviglia" />
          </FormField>

          <div className="flex gap-6">
            <Toggle checked={form.is_validated} onChange={(v) => setForm({ ...form, is_validated: v })} label="Validato dal curatore" />
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.title || !form.work_id}
              className="sentimi-btn-primary flex-1 disabled:opacity-40">
              {saving ? 'Salvataggio...' : 'Salva'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
