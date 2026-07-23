import { useState } from 'react'
import { MapPin, CheckCircle, XCircle, QrCode, Route as RouteIcon } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Select, Toggle } from '@/components/admin/FormField'
import QRGenerator from '@/components/QRGenerator'
import { useAdminResource } from '@/hooks/useAdminResource'
import { placesApi } from '@/api/endpoints'
import { useToastStore } from '@/store/sessionStore'

interface Place {
  id: number
  name: string
  type: string
  description?: string
  address?: string
  is_active: boolean
}

const EMPTY: Omit<Place, 'id'> = { name: '', type: 'museum', description: '', address: '', is_active: true }

export default function PlacesPage() {
  const { data, loading, create, update, remove } = useAdminResource<Place>({ url: '/admin/places' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Place | null>(null)
  const [form, setForm] = useState<Omit<Place, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [qrPlace, setQrPlace] = useState<Place | null>(null)
  const [genPaths, setGenPaths] = useState<number | null>(null)
  const toast = useToastStore()

  const handleGeneratePaths = async (p: Place) => {
    setGenPaths(p.id)
    try {
      const { data } = await placesApi.generatePaths(p.id)
      toast.add(data.message, data.paths_created > 0 ? 'success' : 'info')
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } }
      toast.add(err?.response?.data?.message ?? 'Errore nella generazione dei percorsi.', 'error')
    } finally {
      setGenPaths(null)
    }
  }

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true) }
  const openEdit = (p: Place) => { setEditing(p); setForm({ name: p.name, type: p.type, description: p.description ?? '', address: p.address ?? '', is_active: p.is_active }); setModalOpen(true) }

  const handleSave = async () => {
    setSaving(true)
    if (editing) await update(editing.id, form)
    else await create(form)
    setSaving(false)
    setModalOpen(false)
  }

  return (
    <div className="p-6">
      <PageHeader title="Luoghi" subtitle="Musei, chiese, siti e spazi culturali" icon={MapPin} onAdd={openCreate} addLabel="Nuovo luogo" />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'name', label: 'Nome' },
          { key: 'type', label: 'Tipo', render: (p) => <span className="capitalize text-sentimi-muted text-xs px-2 py-0.5 rounded-full bg-white/5">{p.type}</span> },
          { key: 'address', label: 'Indirizzo', className: 'text-sentimi-muted text-xs' },
          { key: 'is_active', label: 'Attivo', render: (p) => p.is_active
            ? <CheckCircle size={16} className="text-green-400" />
            : <XCircle size={16} className="text-sentimi-muted" />
          },
          {
            key: 'id',
            label: 'Azioni',
            render: (p) => (
              <div className="flex gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); handleGeneratePaths(p) }}
                  disabled={genPaths === p.id}
                  className="p-1.5 rounded-lg text-sentimi-muted hover:text-sentimi-teal hover:bg-sentimi-teal/10 transition-colors disabled:opacity-40"
                  title="Genera percorsi dalle narrazioni AI approvate"
                >
                  <RouteIcon size={15} className={genPaths === p.id ? 'animate-pulse' : ''} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setQrPlace(p) }}
                  className="p-1.5 rounded-lg text-sentimi-muted hover:text-sentimi-accent hover:bg-sentimi-accent/10 transition-colors"
                  title="Mostra QR code"
                >
                  <QrCode size={15} />
                </button>
              </div>
            ),
          },
        ]}
        onEdit={openEdit}
        onDelete={(p) => remove(p.id)}
        emptyMessage="Nessun luogo. Crea il primo."
      />

      {/* Modal QR luogo */}
      <Modal open={!!qrPlace} title="QR Code luogo" onClose={() => setQrPlace(null)}>
        {qrPlace && (
          <div className="flex flex-col items-center gap-4 py-2">
            <p className="text-sentimi-muted text-sm text-center">
              Il visitatore scansiona questo codice per avviare la visita solo in questo luogo.
            </p>
            <QRGenerator
              value={`${window.location.origin}/solo/start?place=${qrPlace.id}`}
              size={220}
              label={qrPlace.name}
              showCopyCode={false}
            />
            <div className="text-center">
              <p className="text-sentimi-light font-medium">{qrPlace.name}</p>
              {qrPlace.address && <p className="text-sentimi-muted text-xs mt-0.5">{qrPlace.address}</p>}
            </div>
            <p className="text-sentimi-muted/60 text-xs text-center">
              URL: {window.location.origin}/solo/start?place={qrPlace.id}
            </p>
          </div>
        )}
      </Modal>

      <Modal open={modalOpen} title={editing ? 'Modifica luogo' : 'Nuovo luogo'} onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <FormField label="Nome" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="es. Palazzo Reale" />
          </FormField>
          <FormField label="Tipo">
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {['museum','church','archaeological','library','gallery','other'].map((t) => (
                <option key={t} value={t} className="bg-sentimi-dark capitalize">{t}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Indirizzo">
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Via..." />
          </FormField>
          <FormField label="Descrizione">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <Toggle checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} label="Luogo attivo" />

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.name} className="sentimi-btn-primary flex-1 disabled:opacity-40">
              {saving ? 'Salvataggio...' : 'Salva'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
