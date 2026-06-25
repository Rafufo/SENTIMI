import { useState } from 'react'
import { Users } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Select } from '@/components/admin/FormField'
import { useAdminResource } from '@/hooks/useAdminResource'

interface AdminUser {
  id: number
  name: string
  email: string
  roles: { name: string }[]
  place_id?: number
}

interface Place { id: number; name: string }

export default function UsersPage() {
  const { data, loading, create, update, remove } = useAdminResource<AdminUser>({ url: '/admin/users' })
  const { data: places } = useAdminResource<Place>({ url: '/admin/places' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'group_leader', place_id: 0 })
  const [saving, setSaving] = useState(false)

  const ROLE_LABELS: Record<string, string> = { admin: 'Admin', curator: 'Curatore', internal_guide: 'Guida interna', group_leader: 'Capogruppo' }

  const openCreate = () => { setEditing(null); setForm({ name: '', email: '', password: '', role: 'group_leader', place_id: 0 }); setModalOpen(true) }
  const openEdit = (u: AdminUser) => {
    setEditing(u)
    setForm({ name: u.name, email: u.email, password: '', role: u.roles?.[0]?.name ?? 'group_leader', place_id: u.place_id ?? 0 })
    setModalOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    const payload = { ...form, place_id: form.place_id || undefined }
    if (!editing) { await create(payload) }
    else {
      const p = { ...payload } as Record<string, unknown>
      if (!p.password) delete p.password
      await update(editing.id, p as Partial<AdminUser>)
    }
    setSaving(false)
    setModalOpen(false)
  }

  return (
    <div className="p-6">
      <PageHeader title="Utenti" subtitle="Guide, curatori, capogruppo e admin" icon={Users} onAdd={openCreate} addLabel="Nuovo utente" />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          { key: 'name', label: 'Nome' },
          { key: 'email', label: 'Email', className: 'text-sentimi-muted text-sm' },
          { key: 'roles', label: 'Ruolo', render: (u) => (
            <span className="text-xs bg-sentimi-accent/10 text-sentimi-accent px-2 py-0.5 rounded-full">
              {ROLE_LABELS[u.roles?.[0]?.name ?? ''] ?? u.roles?.[0]?.name ?? '—'}
            </span>
          )},
        ]}
        onEdit={openEdit}
        onDelete={(u) => remove(u.id)}
      />

      <Modal open={modalOpen} title={editing ? 'Modifica utente' : 'Nuovo utente'} onClose={() => setModalOpen(false)}>
        <div className="space-y-4">
          <FormField label="Nome" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label="Email" required>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </FormField>
          <FormField label={editing ? 'Nuova password (lascia vuoto per non cambiare)' : 'Password'} required={!editing}>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
          </FormField>
          <FormField label="Ruolo" required>
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k} className="bg-sentimi-dark">{v}</option>)}
            </Select>
          </FormField>
          <FormField label="Luogo assegnato" hint="Obbligatorio per guida interna">
            <Select value={form.place_id} onChange={(e) => setForm({ ...form, place_id: Number(e.target.value) })}>
              <option value={0} className="bg-sentimi-dark">-- Nessuno --</option>
              {places.map((p) => <option key={p.id} value={p.id} className="bg-sentimi-dark">{p.name}</option>)}
            </Select>
          </FormField>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} disabled={saving || !form.name || !form.email}
              className="sentimi-btn-primary flex-1 disabled:opacity-40">{saving ? 'Salvataggio...' : 'Salva'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
