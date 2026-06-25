import { useState } from 'react'
import { Brain, CheckCircle, Clock } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Select } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'
import api from '@/api/client'

interface AiSource {
  id: number
  place_id: number
  source_type: string
  title: string
  content: string
  approved: boolean
}

interface Place { id: number; name: string }

const SOURCE_TYPES = ['curatorial_text', 'artist_statement', 'archive', 'press_release', 'guide_note']
const TYPE_LABELS: Record<string, string> = {
  curatorial_text: 'Testo curatoriale', artist_statement: 'Dichiarazione artista',
  archive: 'Archivio', press_release: 'Comunicato stampa', guide_note: 'Nota guida',
}

const EMPTY: Omit<AiSource, 'id'> = { place_id: 0, source_type: 'curatorial_text', title: '', content: '', approved: false }

export default function AiSourcesPage() {
  const { data, loading, create, update, remove, refetch } = useAdminResource<AiSource>({ url: '/admin/ai-sources' })
  const { data: places } = useAdminResource<Place>({ url: '/admin/places' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AiSource | null>(null)
  const [form, setForm] = useState<Omit<AiSource, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  const openEdit = (s: AiSource) => { setEditing(s); setForm({ ...s }); setModalOpen(true) }

  const handleSave = async () => {
    setSaving(true)
    if (editing) await update(editing.id, form)
    else await create(form)
    setSaving(false)
    setModalOpen(false)
  }

  const handleApprove = async (s: AiSource) => {
    await api.post(`/curator/ai-sources/${s.id}/approve`)
    refetch()
  }

  return (
    <div className="p-6">
      <PageHeader title="Fonti AI" subtitle="Testi approvati dal curatore usati dal RAG locale" icon={Brain} onAdd={openCreate} addLabel="Nuova fonte" />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'title', label: 'Titolo' },
          { key: 'source_type', label: 'Tipo', render: (s) => <span className="text-xs text-sentimi-muted">{TYPE_LABELS[s.source_type] ?? s.source_type}</span> },
          { key: 'content', label: 'Estratto', render: (s) => <span className="text-xs text-sentimi-muted italic">{s.content.slice(0, 80)}…</span> },
          { key: 'approved', label: 'Approvata', render: (s) => s.approved
            ? <CheckCircle size={16} className="text-green-400" />
            : <button onClick={() => handleApprove(s)} className="flex items-center gap-1 text-xs text-yellow-400 hover:text-yellow-300 transition-colors">
                <Clock size={12} /> Approva
              </button>
          },
        ]}
        onEdit={openEdit}
        onDelete={(s) => remove(s.id)}
      />

      <Modal open={modalOpen} title={editing ? 'Modifica fonte AI' : 'Nuova fonte AI'} onClose={() => setModalOpen(false)} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Luogo" required>
              <Select value={form.place_id} onChange={(e) => setForm({ ...form, place_id: Number(e.target.value) })}>
                <option value={0} className="bg-sentimi-dark">-- Seleziona --</option>
                {places.map((p) => <option key={p.id} value={p.id} className="bg-sentimi-dark">{p.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Tipo fonte">
              <Select value={form.source_type} onChange={(e) => setForm({ ...form, source_type: e.target.value })}>
                {SOURCE_TYPES.map((t) => <option key={t} value={t} className="bg-sentimi-dark">{TYPE_LABELS[t]}</option>)}
              </Select>
            </FormField>
          </div>

          <FormField label="Titolo" required>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>

          <FormField label="Contenuto" required hint="Questo testo verrà usato dal RAG come contesto per la generazione AI">
            <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={8} />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.title || !form.content || !form.place_id}
              className="sentimi-btn-primary flex-1 disabled:opacity-40">{saving ? 'Salvataggio...' : 'Salva'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
