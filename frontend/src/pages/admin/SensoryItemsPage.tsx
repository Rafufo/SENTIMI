import { useState } from 'react'
import { Wind, CheckCircle } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Select, Toggle } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'

interface SensoryItem {
  id: number
  place_id: number
  type: string
  name: string
  description?: string
  emotion_tags?: string[]
  intensity: number
  safety_notes?: string
  is_active: boolean
}

interface Place { id: number; name: string }

const TYPES = ['tea', 'scent', 'audio', 'visual', 'participatory', 'device']
const TYPE_LABELS: Record<string, string> = { tea: 'Tisana', scent: 'Profumo', audio: 'Audio', visual: 'Visivo', participatory: 'Partecipativo', device: 'Dispositivo' }

const EMPTY: Omit<SensoryItem, 'id'> = {
  place_id: 0, type: 'tea', name: '', description: '', emotion_tags: [],
  intensity: 3, safety_notes: '', is_active: true,
}

export default function SensoryItemsPage() {
  const { data, loading, create, update, remove } = useAdminResource<SensoryItem>({ url: '/admin/sensory-items' })
  const { data: places } = useAdminResource<Place>({ url: '/admin/places' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SensoryItem | null>(null)
  const [form, setForm] = useState<Omit<SensoryItem, 'id'>>(EMPTY)
  const [tagsInput, setTagsInput] = useState('')
  const [saving, setSaving] = useState(false)

  const openCreate = () => { setEditing(null); setForm(EMPTY); setTagsInput(''); setModalOpen(true) }
  const openEdit = (s: SensoryItem) => {
    setEditing(s)
    setForm({ ...s })
    setTagsInput((s.emotion_tags ?? []).join(', '))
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
      <PageHeader title="Stimoli sensoriali" subtitle="Tisane, profumi, audio, dispositivi" icon={Wind} onAdd={openCreate} addLabel="Nuovo stimolo" />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'name', label: 'Nome' },
          { key: 'type', label: 'Tipo', render: (s) => (
            <span className="text-xs text-sentimi-muted bg-white/5 px-2 py-0.5 rounded-full">{TYPE_LABELS[s.type] ?? s.type}</span>
          )},
          { key: 'intensity', label: 'Intensità', render: (s) => (
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full ${i < s.intensity ? 'bg-sentimi-accent' : 'bg-white/10'}`} />
              ))}
            </div>
          )},
          { key: 'is_active', label: 'Attivo', render: (s) => s.is_active
            ? <CheckCircle size={16} className="text-green-400" />
            : <span className="text-sentimi-muted text-xs">—</span>
          },
        ]}
        onEdit={openEdit}
        onDelete={(s) => remove(s.id)}
      />

      <Modal open={modalOpen} title={editing ? 'Modifica stimolo' : 'Nuovo stimolo sensoriale'} onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Luogo" required>
              <Select value={form.place_id} onChange={(e) => setForm({ ...form, place_id: Number(e.target.value) })}>
                <option value={0} className="bg-sentimi-dark">-- Seleziona --</option>
                {places.map((p) => <option key={p.id} value={p.id} className="bg-sentimi-dark">{p.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Tipo">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map((t) => <option key={t} value={t} className="bg-sentimi-dark">{TYPE_LABELS[t]}</option>)}
              </Select>
            </FormField>
          </div>

          <FormField label="Nome" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>

          <FormField label="Descrizione">
            <Textarea value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>

          <FormField label="Intensità (1-5)">
            <div className="flex items-center gap-3">
              <input type="range" min={1} max={5} value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: Number(e.target.value) })}
                className="flex-1" />
              <span className="text-sentimi-light text-sm w-4">{form.intensity}</span>
            </div>
          </FormField>

          <FormField label="Tag emotivi" hint="es. quiete, meraviglia">
            <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
          </FormField>

          <FormField label="Note di sicurezza" hint="Allergie, controindicazioni, avvertenze">
            <Textarea value={form.safety_notes ?? ''} onChange={(e) => setForm({ ...form, safety_notes: e.target.value })} rows={2} />
          </FormField>

          <Toggle checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} label="Attivo" />

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.name || !form.place_id}
              className="sentimi-btn-primary flex-1 disabled:opacity-40">{saving ? 'Salvataggio...' : 'Salva'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
