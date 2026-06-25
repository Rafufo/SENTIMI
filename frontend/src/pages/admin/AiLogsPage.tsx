import { useState } from 'react'
import { Brain, CheckCircle, XCircle, AlertTriangle, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import DataTable from '@/components/admin/DataTable'
import { useAdminResource } from '@/hooks/useAdminResource'
import api from '@/api/client'

interface AiLog {
  id: number
  session_id: number | null
  session_type: 'solo' | 'live'
  prompt_hash: string
  output: string
  approved: boolean
  has_clinical_content: boolean
  created_at: string
}

type Filter = 'all' | 'pending' | 'flagged' | 'approved'

const FILTER_LABELS: Record<Filter, string> = {
  all:      'Tutti',
  pending:  'In attesa',
  flagged:  'Segnalati',
  approved: 'Approvati',
}

function OutputPreview({ output }: { output: string }) {
  const [expanded, setExpanded] = useState(false)
  const preview = output.slice(0, 120)
  const hasMore = output.length > 120

  return (
    <div className="text-xs text-sentimi-muted font-mono">
      <span>{expanded ? output : preview}</span>
      {hasMore && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="ml-1 text-sentimi-accent inline-flex items-center gap-0.5"
        >
          {expanded ? <><ChevronUp size={12} /> meno</> : <><ChevronDown size={12} /> altro</>}
        </button>
      )}
    </div>
  )
}

export default function AiLogsPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const params: Record<string, string> = {}
  if (filter === 'pending')  { params.approved = '0'; params.flagged = '0' }
  if (filter === 'flagged')  { params.flagged = '1' }
  if (filter === 'approved') { params.approved = '1' }

  const { data, loading, refetch, remove } = useAdminResource<AiLog>({
    url: '/admin/ai-logs',
    params,
  })

  const handleApprove = async (log: AiLog) => {
    setActionLoading(log.id)
    try {
      await api.post(`/admin/ai-logs/${log.id}/approve`)
      refetch()
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (log: AiLog) => {
    setActionLoading(log.id)
    try {
      await api.post(`/admin/ai-logs/${log.id}/reject`)
      refetch()
    } finally {
      setActionLoading(null)
    }
  }

  const columns = [
    {
      key: 'id' as const,
      label: 'ID',
      className: 'w-16 text-sentimi-muted',
    },
    {
      key: 'session_type' as const,
      label: 'Tipo',
      render: (row: AiLog) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
          row.session_type === 'live'
            ? 'bg-sentimi-gold/15 text-sentimi-gold'
            : 'bg-sentimi-accent/15 text-sentimi-accent'
        }`}>
          {row.session_type}
        </span>
      ),
    },
    {
      key: 'output' as const,
      label: 'Output',
      render: (row: AiLog) => <OutputPreview output={row.output} />,
    },
    {
      key: 'has_clinical_content' as const,
      label: 'Stato',
      render: (row: AiLog) => {
        if (row.has_clinical_content) return (
          <span className="flex items-center gap-1.5 text-red-400 text-xs">
            <AlertTriangle size={13} /> Segnalato
          </span>
        )
        if (row.approved) return (
          <span className="flex items-center gap-1.5 text-emerald-400 text-xs">
            <CheckCircle size={13} /> Approvato
          </span>
        )
        return (
          <span className="text-sentimi-muted text-xs">In attesa</span>
        )
      },
    },
    {
      key: 'created_at' as const,
      label: 'Data',
      render: (row: AiLog) => (
        <span className="text-sentimi-muted text-xs">
          {new Date(row.created_at).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}
        </span>
      ),
    },
    {
      key: 'id' as const,
      label: 'Azioni',
      render: (row: AiLog) => {
        const busy = actionLoading === row.id
        return (
          <div className="flex items-center gap-1.5">
            {!row.approved && !row.has_clinical_content && (
              <button
                onClick={() => handleApprove(row)}
                disabled={busy}
                className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-400/10 transition-colors disabled:opacity-40"
                title="Approva"
              >
                <CheckCircle size={15} />
              </button>
            )}
            {!row.has_clinical_content && (
              <button
                onClick={() => handleReject(row)}
                disabled={busy}
                className="p-1.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-40"
                title="Segna come clinico"
              >
                <XCircle size={15} />
              </button>
            )}
            <button
              onClick={() => remove(row.id)}
              className="p-1.5 rounded-lg text-sentimi-muted hover:bg-white/5 transition-colors"
              title="Elimina"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PageHeader
        title="Log AI"
        subtitle="Monitoraggio e validazione degli output generati da Ollama"
        icon={Brain}
      />

      {/* Filtri */}
      <div className="flex gap-2">
        {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-sentimi-accent text-white'
                : 'bg-white/5 text-sentimi-muted hover:bg-white/10'
            }`}
          >
            {FILTER_LABELS[f]}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyMessage="Nessun log trovato."
      />

      <p className="text-xs text-sentimi-muted text-center">
        I log AI vengono generati automaticamente dal motore narrativo. Approvare un log lo rende disponibile come riferimento per la validazione curatoriale.
      </p>
    </div>
  )
}
