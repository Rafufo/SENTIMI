import { useState } from 'react'
import { ShieldCheck, Image, Brain, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import api from '@/api/client'
import { useAdminResource } from '@/hooks/useAdminResource'

interface Work {
  id: number
  title: string
  author: string
  period: string
  description?: string
  is_validated: boolean
  place?: { name: string }
}

interface AiSource {
  id: number
  title: string
  content: string
  source_url?: string
  approved: boolean
  place?: { name: string }
}

function ValidationCard<T extends { id: number }>({
  item,
  title,
  meta,
  body,
  isApproved,
  onApprove,
  onReject,
  approveLabel = 'Approva',
  rejectLabel  = 'Non validare',
}: {
  item: T
  title: string
  meta?: string
  body?: string
  isApproved: boolean
  onApprove: (item: T) => void
  onReject: (item: T) => void
  approveLabel?: string
  rejectLabel?: string
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={`sentimi-card ${isApproved ? 'border-emerald-500/20' : 'border-white/10'} transition-all`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sentimi-light font-medium text-sm truncate">{title}</h3>
            {isApproved && <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />}
          </div>
          {meta && <p className="text-sentimi-muted text-xs">{meta}</p>}
          {body && (
            <div className="mt-2">
              <p className={`text-sentimi-muted text-xs leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
                {body}
              </p>
              {body.length > 120 && (
                <button
                  onClick={() => setExpanded((v) => !v)}
                  className="text-sentimi-accent text-xs mt-1 flex items-center gap-1"
                >
                  {expanded ? <><ChevronUp size={11} /> meno</> : <><ChevronDown size={11} /> altro</>}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5 flex-shrink-0">
          <button
            onClick={() => onApprove(item)}
            disabled={isApproved}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <CheckCircle size={13} />
            {approveLabel}
          </button>
          <button
            onClick={() => onReject(item)}
            disabled={isApproved}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 text-sentimi-muted hover:bg-red-500/10 hover:text-red-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <XCircle size={13} />
            {rejectLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

type Tab = 'works' | 'sources'

export default function CuratorialValidationPage() {
  const [tab, setTab]                 = useState<Tab>('works')
  const [, setActionLoading] = useState<number | null>(null)

  const {
    data: works,
    loading: worksLoading,
    refetch: refetchWorks,
  } = useAdminResource<Work>({ url: '/admin/works', params: { validated: '0' } })

  const {
    data: sources,
    loading: sourcesLoading,
    refetch: refetchSources,
  } = useAdminResource<AiSource>({ url: '/admin/ai-sources', params: { approved: '0' } })

  const handleApproveWork = async (work: Work) => {
    setActionLoading(work.id)
    try {
      await api.post(`/curator/works/${work.id}/approve`)
      refetchWorks()
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectWork = async (work: Work) => {
    // In MVP: semplicemente rimuove dalla lista (non elimina) — marca come non validata
    setActionLoading(work.id)
    try {
      await api.put(`/admin/works/${work.id}`, { is_validated: false })
      refetchWorks()
    } finally {
      setActionLoading(null)
    }
  }

  const handleApproveSource = async (source: AiSource) => {
    setActionLoading(source.id)
    try {
      await api.post(`/curator/ai-sources/${source.id}/approve`)
      refetchSources()
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectSource = async (source: AiSource) => {
    setActionLoading(source.id)
    try {
      await api.put(`/admin/ai-sources/${source.id}`, { approved: false })
      refetchSources()
    } finally {
      setActionLoading(null)
    }
  }

  const pendingWorks   = works.filter((w) => !w.is_validated)
  const pendingSources = sources.filter((s) => !s.approved)

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <PageHeader
        title="Validazione Curatoriale"
        subtitle="Approva opere e fonti AI prima della pubblicazione"
        icon={ShieldCheck}
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/5 pb-1">
        <button
          onClick={() => setTab('works')}
          className={`flex items-center gap-2 px-4 py-2 rounded-t-xl text-sm font-medium transition-colors ${
            tab === 'works'
              ? 'text-sentimi-light border-b-2 border-sentimi-accent'
              : 'text-sentimi-muted hover:text-sentimi-light'
          }`}
        >
          <Image size={15} />
          Opere
          {pendingWorks.length > 0 && (
            <span className="bg-sentimi-accent text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
              {pendingWorks.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('sources')}
          className={`flex items-center gap-2 px-4 py-2 rounded-t-xl text-sm font-medium transition-colors ${
            tab === 'sources'
              ? 'text-sentimi-light border-b-2 border-sentimi-accent'
              : 'text-sentimi-muted hover:text-sentimi-light'
          }`}
        >
          <Brain size={15} />
          Fonti AI
          {pendingSources.length > 0 && (
            <span className="bg-sentimi-accent text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
              {pendingSources.length}
            </span>
          )}
        </button>
      </div>

      {/* Opere */}
      {tab === 'works' && (
        <div className="space-y-3">
          {worksLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="sentimi-card h-20 animate-pulse bg-white/3" />
            ))
          ) : pendingWorks.length === 0 ? (
            <div className="sentimi-card text-center py-8 text-sentimi-muted">
              <CheckCircle size={32} className="mx-auto mb-2 text-emerald-400/40" />
              <p className="text-sm">Nessuna opera in attesa di validazione.</p>
            </div>
          ) : (
            pendingWorks.map((work) => (
              <ValidationCard
                key={work.id}
                item={work}
                title={work.title}
                meta={`${work.author}${work.period ? ` · ${work.period}` : ''}${work.place ? ` · ${work.place.name}` : ''}`}
                body={work.description}
                isApproved={work.is_validated}
                onApprove={handleApproveWork}
                onReject={handleRejectWork}
                approveLabel="Valida opera"
                rejectLabel="Rifiuta"
              />
            ))
          )}
        </div>
      )}

      {/* Fonti AI */}
      {tab === 'sources' && (
        <div className="space-y-3">
          {sourcesLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="sentimi-card h-20 animate-pulse bg-white/3" />
            ))
          ) : pendingSources.length === 0 ? (
            <div className="sentimi-card text-center py-8 text-sentimi-muted">
              <CheckCircle size={32} className="mx-auto mb-2 text-emerald-400/40" />
              <p className="text-sm">Nessuna fonte AI in attesa di approvazione.</p>
            </div>
          ) : (
            pendingSources.map((source) => (
              <ValidationCard
                key={source.id}
                item={source}
                title={source.title}
                meta={source.place?.name}
                body={source.content}
                isApproved={source.approved}
                onApprove={handleApproveSource}
                onReject={handleRejectSource}
                approveLabel="Approva fonte"
                rejectLabel="Rifiuta"
              />
            ))
          )}
        </div>
      )}

      <p className="text-xs text-sentimi-muted text-center">
        Solo le opere validate e le fonti approvate vengono usate dal motore AI per generare le narrazioni.
      </p>
    </div>
  )
}
