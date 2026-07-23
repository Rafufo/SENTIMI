import { useState } from 'react'
import { LayoutGrid } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Select } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'

interface Room {
  id: number
  place_id: number
  name: string
  description?: string
  floor?: string
  sort_order?: number
}

const EMPTY: Omit<Room, 'id'> = { place_id: 0, name: '', description: '', floor: '', sort_order: 0 }

interface Place { id: number; name: string }

export default function RoomsPage() {
  const { data, loading, create, update, remove } = useAdminResource<Room>({ url: '/admin/rooms' })
  const { data: places } = useAdminResource<Place>({ url: '/admin/places' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const [form, setForm] = useState<Omit<Room, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  const openEdit = (r: Room) => {
    setEditing(r)
    setForm({ place_id: r.place_id, name: r.name, description: r.description ?? '', floor: r.floor ?? '', sort_order: r.sort_order ?? 0 })
    setModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (editing) await update(editing.id, form)
      else await create(form)
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const placeName = (id: number) => places.find((p) => p.id === id)?.name ?? `#${id}`

  const columns = [
    { key: 'id' as const,    label: 'ID',     className: 'w-16 text-sentimi-muted' },
    { key: 'name' as const,  label: 'Sala' },
    {
      key: 'place_id' as const,
      label: 'Luogo',
      render: (r: Room) => <span className="text-sentimi-muted text-sm">{placeName(r.place_id)}</span>,
    },
    {
      key: 'floor' as const,
      label: 'Piano',
      render: (r: Room) => <span className="text-sentimi-muted text-sm">{r.floor || '—'}</span>,
    },
    {
      key: 'sort_order' as const,
      label: 'Ordine',
      render: (r: Room) => <span className="text-sentimi-muted text-sm">{r.sort_order ?? '—'}</span>,
    },
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 animate-fade-in">
      <PageHeader
        title="Sale"
        subtitle="Gestione delle sale e degli spazi espositivi"
        icon={LayoutGrid}
        onAdd={openCreate}
        addLabel="Nuova sala"
      />

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        onEdit={openEdit}
        onDelete={(r) => remove(r.id)}
        emptyMessage="Nessuna sala. Creane una."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Modifica sala' : 'Nuova sala'}>
        <div className="space-y-4">
          <FormField label="Luogo">
            <Select
              value={form.place_id}
              onChange={(e) => setForm((f) => ({ ...f, place_id: Number(e.target.value) }))}
            >
              <option value={0} className="bg-sentimi-dark">-- Seleziona luogo --</option>
              {places.map((p) => (
                <option key={p.id} value={p.id} className="bg-sentimi-dark">{p.name}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Nome sala">
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="es. Sala I — Arte medievale" />
          </FormField>

          <FormField label="Piano">
            <Input value={form.floor ?? ''} onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))} placeholder="es. Piano terra, Primo piano" />
          </FormField>

          <FormField label="Descrizione">
            <Textarea value={form.description ?? ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Descrizione dello spazio..." />
          </FormField>

          <FormField label="Ordine di visita">
            <Input
              value={String(form.sort_order ?? 0)}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))}
              placeholder="0"
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.name || !form.place_id} className="sentimi-btn-primary disabled:opacity-50">
              {saving ? 'Salvataggio...' : 'Salva'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
