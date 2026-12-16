import { useAuthStore } from '@/store/sessionStore'
import { useRef, useState, useCallback, useEffect } from 'react'
import { Image, CheckCircle, QrCode, Upload, X, Sparkles, RefreshCw, Check, ChevronDown, ChevronUp, Pencil, Save, Volume2 } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import FormField, { Input, Textarea, Select, Toggle } from '@/components/admin/FormField'
import QRGenerator from '@/components/QRGenerator'
import { useAdminResource } from '@/hooks/useAdminResource'
import { worksApi, type NarrationStatus } from '@/api/endpoints'

interface Work {
  id: number
  place_id: number
  room_id?: number
  title: string
  author?: string
  period?: string
  description?: string
  image_path?: string
  is_validated: boolean
  is_active: boolean
}

interface Place { id: number; name: string }

const EMPTY: Omit<Work, 'id'> = {
  place_id: 0, room_id: undefined, title: '', author: '', period: '',
  description: '', image_path: '', is_validated: false, is_active: true,
}

export default function WorksPage() {
  const canApprove = useAuthStore((state) => state.user?.roles.includes('admin'))
  const [approving, setApproving] = useState<number | null>(null)
  const [narrLanguage, setNarrLanguage] = useState('it')
  const { data, loading, create, update, remove, refetch } = useAdminResource<Work>({ url: '/admin/works' })
  const { data: places } = useAdminResource<Place>({ url: '/admin/places' })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Work | null>(null)
  const [form, setForm] = useState<Omit<Work, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [qrWork, setQrWork] = useState<Work | null>(null)

  // Narrations panel
  const [narrWork, setNarrWork]           = useState<Work | null>(null)
  const [narrStatus, setNarrStatus]       = useState<NarrationStatus[]>([])
  const [narrLoading, setNarrLoading]     = useState(false)
  const [narrError, setNarrError]         = useState<string | null>(null)
  const [generating, setGenerating]       = useState(false)
  const [expandedNarr, setExpandedNarr]   = useState<number | null>(null)
  const [editingNarr, setEditingNarr]     = useState<number | null>(null)
  const [editForm, setEditForm]           = useState<Partial<NarrationStatus>>({})
  const [savingNarr, setSavingNarr]       = useState(false)
  const [temperature, setTemperature]     = useState(0.4)
  const [ttsBusy, setTtsBusy]             = useState<number | null>(null)   // opera in generazione TTS
  const [savedNarr, setSavedNarr]         = useState<number | null>(null)   // narrazione appena salvata (audio in rigenerazione)

  const refreshStatus = useCallback(async (workId: number) => {
    setNarrError(null)
    try {
      const { data } = await worksApi.narrationStatus(workId)
      setNarrStatus(data.narrations ?? [])
    } catch (e: unknown) {
      const err = e as { response?: { status?: number; data?: { message?: string } }; message?: string }
      const status = err?.response?.status
      const msg = err?.response?.data?.message || err?.message || 'Errore di rete'
      setNarrError(status ? `Errore ${status}: ${msg}` : msg)
      console.error('narrationStatus error:', e)
    }
  }, [])

  const openNarrations = useCallback(async (w: Work) => {
    setNarrWork(w)
    setNarrStatus([])
    setNarrError(null)
    setNarrLoading(true)
    await refreshStatus(w.id)
    setNarrLoading(false)
  }, [refreshStatus])

  // Polling automatico ogni 6s mentre il modal è aperto
  useEffect(() => {
    if (!narrWork) return
    const id = setInterval(() => refreshStatus(narrWork.id), 6000)
    return () => clearInterval(id)
  }, [narrWork, refreshStatus])

  const handleGenerate = async (overwrite = false) => {
    if (!narrWork) return
    setGenerating(true)
    try {
      await worksApi.generateNarrations(narrWork.id, overwrite, temperature)
    } catch { /* ignore */ }
    setGenerating(false)
  }

  // Genera/rigenera l'audio TTS di tutta l'opera (dalla riga della tabella).
  const handleGenerateWorkTts = async (w: Work, e: React.MouseEvent) => {
    e.stopPropagation()
    setTtsBusy(w.id)
    try {
      await worksApi.generateWorkTts(w.id)
    } catch { /* ignore */ }
    // Il worker sintetizza in background: sblocco il pulsante dopo poco.
    setTimeout(() => setTtsBusy((cur) => (cur === w.id ? null : cur)), 2000)
  }

  const handleApprove = async (narration: NarrationStatus) => {
    if (!narrWork || !canApprove || approving !== null) return
    setApproving(narration.id)
    setNarrError('')
    try {
      await worksApi.approveNarration(narrWork.id, narration.id, narration.revision)
      await refreshStatus(narrWork.id)
    } catch {
      setNarrError('Approvazione non salvata. Aggiorna e verifica la versione del testo.')
    } finally {
      setApproving(null)
    }
  }

  const startEdit = (n: NarrationStatus) => {
    setEditingNarr(n.id)
    setEditForm({
      title: n.title ?? '',
      intro: n.intro ?? '',
      observation_detail: n.observation_detail ?? '',
      guide_question: n.guide_question ?? '',
      gesture: n.gesture ?? '',
      audio_text: n.audio_text ?? '',
      safety_note: n.safety_note ?? '',
    })
  }

  const handleSaveNarration = async (narration: NarrationStatus) => {
    if (!narrWork) return
    setSavingNarr(true)
    try {
      const { data } = await worksApi.updateNarration(narrWork.id, narration.id, editForm)
      setNarrStatus(prev => prev.map(n => n.id === narration.id ? { ...n, ...data } : n))
      setEditingNarr(null)
      // Il backend ha accodato la rigenerazione dell'audio: segnalalo finche'
      // il polling non riporta il nuovo file.
      setSavedNarr(narration.id)
      setTimeout(() => setSavedNarr((cur) => (cur === narration.id ? null : cur)), 12000)
    } catch { /* ignore */ }
    setSavingNarr(false)
  }

  // Image upload state
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setImagePreview(null)
    setImageFile(null)
    setModalOpen(true)
  }

  const openEdit = (w: Work) => {
    setEditing(w)
    setForm({
      place_id: w.place_id, room_id: w.room_id, title: w.title,
      author: w.author ?? '', period: w.period ?? '', description: w.description ?? '',
      image_path: w.image_path ?? '', is_validated: w.is_validated, is_active: w.is_active,
    })
    setImagePreview(w.image_path ?? null)
    setImageFile(null)
    setModalOpen(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setSaving(true)
    let savedWork: Work
    if (editing) {
      savedWork = (await update(editing.id, form)) as Work
    } else {
      savedWork = (await create(form)) as Work
    }

    // Upload immagine se presente
    if (imageFile && savedWork?.id) {
      setUploadingImage(true)
      try {
        await worksApi.uploadImage(savedWork.id, imageFile)
      } catch { /* ignore */ }
      setUploadingImage(false)
      // La lista era stata aggiornata da create/update PRIMA dell'upload:
      // rileggo ora, altrimenti l'immagine appare solo dopo un edit+save.
      await refetch()
    }

    setSaving(false)
    setModalOpen(false)
  }

  const clearImage = () => {
    setImagePreview(null)
    setImageFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Opere"
        subtitle="Dipinti, sculture, reperti e installazioni"
        icon={Image}
        onAdd={openCreate}
        addLabel="Nuova opera"
      />

      <DataTable
        data={data}
        loading={loading}
        columns={[
          {
            key: 'image_path',
            label: '',
            className: 'w-10',
            render: (w) =>
              w.image_path ? (
                <img
                  src={w.image_path}
                  alt={w.title}
                  className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <Image size={12} className="text-sentimi-muted" />
                </div>
              ),
          },
          { key: 'title', label: 'Titolo' },
          { key: 'author', label: 'Autore', className: 'text-sentimi-muted' },
          { key: 'period', label: 'Periodo', className: 'text-sentimi-muted text-xs' },
          {
            key: 'is_validated',
            label: 'Validata',
            render: (w) =>
              w.is_validated ? (
                <CheckCircle size={16} className="text-green-400" />
              ) : (
                <span className="text-xs text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full">
                  In attesa
                </span>
              ),
          },
          {
            key: 'id',
            label: '',
            render: (w) => (
              <div className="flex gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); openNarrations(w) }}
                  className="p-1.5 rounded-lg text-sentimi-muted hover:text-sentimi-teal hover:bg-sentimi-teal/10 transition-colors"
                  title="Narrazioni"
                >
                  <Sparkles size={15} />
                </button>
                <button
                  onClick={(e) => handleGenerateWorkTts(w, e)}
                  disabled={ttsBusy === w.id}
                  className="p-1.5 rounded-lg text-sentimi-muted hover:text-sentimi-teal hover:bg-sentimi-teal/10 transition-colors disabled:opacity-40"
                  title="Genera audio TTS dell'opera"
                >
                  <Volume2 size={15} className={ttsBusy === w.id ? 'animate-pulse' : ''} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setQrWork(w) }}
                  className="p-1.5 rounded-lg text-sentimi-muted hover:text-sentimi-teal hover:bg-sentimi-teal/10 transition-colors"
                  title="Mostra QR code"
                >
                  <QrCode size={15} />
                </button>
              </div>
            ),
          },
        ]}
        onEdit={openEdit}
        onDelete={(w) => remove(w.id)}
        emptyMessage="Nessuna opera. Crea la prima."
      />

      {/* Modal Narrazioni AI */}
      <Modal
        open={!!narrWork}
        title={`Narrazioni — ${narrWork?.title ?? ''}`}
        onClose={() => setNarrWork(null)}
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-sentimi-muted text-sm font-body">
            Prepara le narrazioni per ogni modo di visita. Il visitatore vede solo quelle che hai approvato.
          </p>

          {/* Temperatura */}
          <div className="flex items-center gap-3 py-2 px-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex flex-col flex-1 gap-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider">
                  Libertà di riscrittura (bassa = fedele alla scheda)
                </span>
                <span className="text-xs font-mono text-sentimi-light w-8 text-right">{temperature.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.1} max={1.0} step={0.1}
                value={temperature}
                onChange={e => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-sentimi-teal cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-sentimi-muted font-body">
                <span>0.1 fedele</span>
                <span>1.0 creativo</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => handleGenerate(false)}
              disabled={generating}
              className="sentimi-btn-primary flex items-center gap-2 text-sm disabled:opacity-40"
            >
              <Sparkles size={14} />
              {generating ? 'In preparazione…' : 'Prepara mancanti'}
            </button>
            <button
              onClick={() => handleGenerate(true)}
              disabled={generating}
              className="sentimi-btn-secondary flex items-center gap-2 text-sm disabled:opacity-40"
            >
              <RefreshCw size={14} />
              Riscrivi tutte
            </button>
            <button
              onClick={() => narrWork && refreshStatus(narrWork.id)}
              className="sentimi-btn-secondary flex items-center gap-2 text-sm"
              title="Aggiorna stato"
            >
              <RefreshCw size={14} />
              Aggiorna
            </button>

          </div>

          {narrStatus.length > 0 && narrStatus.every(n => !n.is_approved) && (
            <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 px-3 py-2 text-xs text-yellow-300 font-body">
              L’amministratore approva ogni testo. Le tappe senza una narrazione approvata vengono escluse.
            </div>
          )}

          {narrError && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-400 font-body">
              {narrError}
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-sentimi-muted">
            Lingua
            <select className="sentimi-input" value={narrLanguage} onChange={(e) => {
              setNarrLanguage(e.target.value)
              setExpandedNarr(null)
              setEditingNarr(null)
            }}>
              <option value="it">Italiano</option><option value="en">Inglese</option>
              <option value="fr">Francese</option><option value="de">Tedesco</option><option value="es">Spagnolo</option>
            </select>
          </label>
          {narrLoading ? (
            <p className="text-sentimi-muted text-sm font-body">Caricamento stato…</p>
          ) : !narrStatus.some((n) => n.language === narrLanguage) ? (
            <p className="text-sentimi-muted text-sm font-body italic">Nessuna narrazione generata ancora.</p>
          ) : (
            <div className="space-y-2">
              {narrStatus.filter((n) => n.language === narrLanguage).map((n) => {
                const isOpen    = expandedNarr === n.id
                const isEditing = editingNarr === n.id
                return (
                  <div key={n.id} className="rounded-xl bg-white/5 border border-white/10 overflow-hidden">
                    {/* Header row */}
                    <div className="flex items-center justify-between py-2 px-3">
                      <button
                        onClick={() => setExpandedNarr(isOpen ? null : n.id)}
                        className="flex items-center gap-2 flex-1 min-w-0 text-left"
                      >
                        {isOpen ? <ChevronUp size={13} className="text-sentimi-muted flex-shrink-0" /> : <ChevronDown size={13} className="text-sentimi-muted flex-shrink-0" />}
                        <span className="text-xs font-sans font-semibold text-sentimi-light capitalize">{n.emotion_name}</span>
                        {n.title && <span className="text-sentimi-muted text-xs font-body truncate">— {n.title}</span>}
                      </button>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        {n.is_approved ? (
                          <span className="text-xs text-green-400 flex items-center gap-1 font-body">
                            <Check size={11} /> Approvata
                          </span>
                        ) : canApprove && isOpen && !isEditing ? (
                          <button
                            disabled={approving !== null}
                            onClick={() => handleApprove(n)}
                            className="text-xs px-2 py-0.5 rounded-lg border border-sentimi-teal/40 text-sentimi-teal hover:bg-sentimi-teal/10 transition-colors font-body"
                          >
                            {approving === n.id ? 'Approvazione…' : 'Approva e pubblica'}
                          </button>
                        ) : <span className="text-xs text-sentimi-muted">In revisione</span>}
                      </div>
                    </div>

                    {/* Expanded content */}
                    {isOpen && (
                      <div className="px-3 pb-3 space-y-3 border-t border-white/10 pt-3">
                        {isEditing ? (
                          /* ── Edit mode ── */
                          <div className="space-y-3">
                            {(
                              [
                                { key: 'title',              label: 'Titolo',                rows: 1  },
                                { key: 'intro',              label: 'Intro',                 rows: 5  },
                                { key: 'observation_detail', label: 'Dettaglio osservazione',rows: 4  },
                                { key: 'guide_question',     label: 'Domanda guida',         rows: 2  },
                                { key: 'gesture',            label: 'Gesto',                 rows: 2  },
                                { key: 'safety_note',        label: 'Nota di sicurezza',     rows: 2  },
                              ] as const
                            ).map(({ key, label, rows }) => (
                              <div key={key}>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">{label}</p>
                                <textarea
                                  rows={rows}
                                  value={(editForm[key] as string) ?? ''}
                                  onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                                  className="w-full bg-white/5 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-sentimi-light font-body resize-y focus:outline-none focus:border-sentimi-teal/50"
                                />
                              </div>
                            ))}

                            {/* Testo audio — campo separato con helper */}
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider">
                                  Testo audio <span className="text-sentimi-muted normal-case">(letto dal TTS al visitatore)</span>
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const compiled = [
                                      editForm.intro,
                                      editForm.observation_detail,
                                      editForm.guide_question,
                                      editForm.gesture,
                                    ].filter(Boolean).join('\n\n')
                                    setEditForm(f => ({ ...f, audio_text: compiled }))
                                  }}
                                  className="text-[10px] px-2 py-0.5 rounded border border-sentimi-teal/30 text-sentimi-teal hover:bg-sentimi-teal/10 transition-colors font-body"
                                >
                                  Compila da tutti i campi
                                </button>
                              </div>
                              <textarea
                                rows={8}
                                value={(editForm.audio_text as string) ?? ''}
                                onChange={e => setEditForm(f => ({ ...f, audio_text: e.target.value }))}
                                className="w-full bg-white/5 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-sentimi-light font-body resize-y focus:outline-none focus:border-sentimi-teal/50"
                              />
                            </div>
                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={() => handleSaveNarration(n)}
                                disabled={savingNarr}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sentimi-teal/20 border border-sentimi-teal/40 text-sentimi-teal text-xs font-body hover:bg-sentimi-teal/30 transition-colors disabled:opacity-40"
                              >
                                <Save size={12} />
                                {savingNarr ? 'Salvataggio…' : 'Salva'}
                              </button>
                              <button
                                onClick={() => setEditingNarr(null)}
                                disabled={savingNarr}
                                className="px-3 py-1.5 rounded-lg border border-white/20 text-sentimi-muted text-xs font-body hover:text-sentimi-light transition-colors"
                              >
                                Annulla
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* ── Read mode ── */
                          <>
                            {n.intro && (
                              <div>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">Intro</p>
                                <p className="text-xs text-sentimi-light font-body leading-relaxed">{n.intro}</p>
                              </div>
                            )}
                            {n.observation_detail && (
                              <div>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">Dettaglio osservazione</p>
                                <p className="text-xs text-sentimi-light font-body leading-relaxed">{n.observation_detail}</p>
                              </div>
                            )}
                            {n.audio_text && (
                              <div>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">Testo audio</p>
                                <p className="text-xs text-sentimi-light font-body leading-relaxed">{n.audio_text}</p>
                              </div>
                            )}
                            {/* Audio TTS: ascoltabile e verificabile dall'admin */}
                            {(n.audio_url || savedNarr === n.id) && (
                              <div>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">Audio</p>
                                {n.audio_url && (
                                  <audio controls preload="none" src={n.audio_url} className="w-full h-8" />
                                )}
                                {savedNarr === n.id && (
                                  <p className="text-[11px] text-sentimi-muted font-body mt-1 flex items-center gap-1">
                                    <Volume2 size={11} className="animate-pulse" />
                                    Audio in rigenerazione dal testo salvato…
                                  </p>
                                )}
                              </div>
                            )}
                            {n.guide_question && (
                              <div>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">Domanda guida</p>
                                <p className="text-xs text-sentimi-light font-body italic">{n.guide_question}</p>
                              </div>
                            )}
                            {n.gesture && (
                              <div>
                                <p className="text-[10px] font-sans font-semibold text-sentimi-teal uppercase tracking-wider mb-1">Gesto</p>
                                <p className="text-xs text-sentimi-light font-body">{n.gesture}</p>
                              </div>
                            )}
                            {n.safety_note && (
                              <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 px-2 py-1.5">
                                <p className="text-[10px] font-sans font-semibold text-yellow-400 uppercase tracking-wider mb-0.5">Nota di sicurezza</p>
                                <p className="text-xs text-yellow-200 font-body">{n.safety_note}</p>
                              </div>
                            )}
                            <div className="flex items-center justify-between pt-1">
                              {n.model_used && (
                                <p className="text-[10px] text-sentimi-muted font-body">Modello: {n.model_used}</p>
                              )}
                              <button
                                onClick={() => startEdit(n)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-sentimi-muted text-xs font-body hover:text-sentimi-light hover:border-white/40 transition-colors ml-auto"
                              >
                                <Pencil size={11} />
                                Modifica
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {generating && (
            <p className="text-xs text-sentimi-muted font-body animate-pulse">
              Il worker sta generando le narrazioni in background. La pagina si aggiorna automaticamente ogni 8 secondi.
            </p>
          )}
        </div>
      </Modal>

      {/* Modal QR */}
      <Modal open={!!qrWork} title="QR Code opera" onClose={() => setQrWork(null)}>
        {qrWork && (
          <div className="flex flex-col items-center gap-4 py-2">
            <p className="text-sentimi-muted text-sm text-center">
              Il visitatore scansiona questo codice per avviare la visita solo dal luogo di questa opera.
            </p>
            <QRGenerator
              value={`${window.location.origin}/solo/start?place=${qrWork.place_id}`}
              size={220}
              label={qrWork.title}
              showCopyCode={false}
            />
            <div className="text-center">
              <p className="text-sentimi-light font-medium">{qrWork.title}</p>
              {qrWork.author && <p className="text-sentimi-muted text-xs mt-0.5">{qrWork.author}</p>}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal crea/modifica */}
      <Modal
        open={modalOpen}
        title={editing ? 'Modifica opera' : 'Nuova opera'}
        onClose={() => setModalOpen(false)}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Luogo" required>
              <Select
                value={form.place_id}
                onChange={(e) => setForm({ ...form, place_id: Number(e.target.value) })}
              >
                <option value={0} className="bg-sentimi-dark">-- Seleziona --</option>
                {places.map((p) => (
                  <option key={p.id} value={p.id} className="bg-sentimi-dark">{p.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Titolo" required>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Autore">
              <Input
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
              />
            </FormField>
            <FormField label="Periodo">
              <Input
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                placeholder="es. Rinascimento"
              />
            </FormField>
          </div>

          <FormField label="Descrizione">
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
          </FormField>

          {/* ── Immagine dell'opera ── */}
          <FormField label="Immagine dell'opera">
            <div className="flex gap-3 items-start">
              {/* Preview */}
              {imagePreview ? (
                <div className="relative flex-shrink-0">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-24 h-24 rounded-xl object-cover border border-white/10"
                  />
                  <button
                    onClick={clearImage}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center"
                    title="Rimuovi"
                  >
                    <X size={10} />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <Image size={20} className="text-sentimi-muted" />
                </div>
              )}

              <div className="flex-1 space-y-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-dashed border-white/20 text-sentimi-muted hover:border-sentimi-teal/40 hover:text-sentimi-teal transition-colors text-sm"
                >
                  <Upload size={14} />
                  {imagePreview ? 'Sostituisci immagine' : 'Carica immagine'}
                </button>
                <p className="text-xs text-sentimi-muted/60">
                  JPEG, PNG, WebP — max 5 MB
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
            </div>
          </FormField>

          <div className="flex gap-6">
            <Toggle
              checked={form.is_validated}
              onChange={(v) => setForm({ ...form, is_validated: v })}
              label="Validata dal curatore"
            />
            <Toggle
              checked={form.is_active}
              onChange={(v) => setForm({ ...form, is_active: v })}
              label="Attiva"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="sentimi-btn-secondary flex-1">
              Annulla
            </button>
            <button
              onClick={handleSave}
              disabled={saving || uploadingImage || !form.title || !form.place_id}
              className="sentimi-btn-primary flex-1 disabled:opacity-40"
            >
              {uploadingImage ? 'Caricamento immagine…' : saving ? 'Salvataggio…' : 'Salva'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
