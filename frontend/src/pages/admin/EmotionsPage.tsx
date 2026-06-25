import { useState } from 'react'
import { Heart } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Select } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'

interface Emotion {
  id: number
  name: string
  axis?: string
  color: string
  description?: string
  safe_copy?: string
  sort_order: number
}

const EMPTY: Omit<Emotion, 'id'> = { name: '', axis: 'valence', color: '#6B8FA0', description: '', safe_copy: '', sort_order: 0 }

export default function EmotionsPage() {
  const { data, loading, create, update, remove } = useAdminResource<Emotion>({ url: '/admin/emotions' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Emotion | null>(null)
  const [form, setForm] = useState<Omit<Emotion, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  const openEdit = (e: Emotion) => { setEditing(e); setForm({ name: e.name, axis: e.axis ?? 'valence', color: e.color, description: e.description ?? '', safe_copy: e.safe_copy ?? '', sort_order: e.sort_order }); setModalOpen(true) }

  const handleSave = async () => {
    setSaving(true)
    if (editing) await update(editing.id, form)
    else await create(form)
    setSaving(false)
    setModalOpen(false)
  }

  return (
    <div className="p-6">
      <PageHeader title="Emozioni" subtitle="Vocabolario emotivo non diagnostico della piattaforma" icon={Heart} onAdd={openCreate} addLabel="Nuova emozione" />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'name', label: 'Nome', render: (e) => (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: e.color }} />
              <span className="capitalize">{e.name}</span>
            </div>
          )},
          { key: 'axis', label: 'Asse', className: 'text-sentimi-muted text-xs' },
          { key: 'safe_copy', label: 'Formula poetica', className: 'text-sentimi-muted text-xs max-w-sm truncate italic' },
          { key: 'sort_order', label: 'Ordine', className: 'text-sentimi-muted text-xs' },
        ]}
        onEdit={openEdit}
        onDelete={(e) => remove(e.id)}
      />

      <Modal open={modalOpen} title={editing ? 'Modifica emozione' : 'Nuova emozione'} onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Nome" required hint="es. quiete, meraviglia, tensione">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </FormField>
            <FormField label="Colore">
              <div className="flex gap-2 items-center">
                <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-12 h-10 rounded-lg border border-white/10 bg-transparent cursor-pointer p-1" />
                <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="font-mono" />
              </div>
            </FormField>
          </div>
          <FormField label="Asse">
            <Select value={form.axis} onChange={(e) => setForm({ ...form, axis: e.target.value })}>
              {['valence', 'arousal', 'dominance'].map((a) => (
                <option key={a} value={a} className="bg-sentimi-dark">{a}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Formula poetica (safe copy)" hint="Non clinica — es. 'Emerge un bisogno di quiete'">
            <Textarea value={form.safe_copy ?? ''} onChange={(e) => setForm({ ...form, safe_copy: e.target.value })} rows={2} />
          </FormField>
          <FormField label="Descrizione interna">
            <Textarea value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.name}
              className="sentimi-btn-primary flex-1 disabled:opacity-40">{saving ? 'Salvataggio...' : 'Salva'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
