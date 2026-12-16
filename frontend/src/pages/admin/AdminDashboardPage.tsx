import { useEffect, useState } from 'react'
import { MapPin, Image, Users, Brain, ActivitySquare, AlertTriangle, Clock, CheckCircle } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import api from '@/api/client'

interface DashboardStats {
  places:   { total: number; active: number }
  works:    { total: number; validated: number }
  sessions: { solo_today: number; solo_total: number; live_active: number; live_total: number }
  ai:       { logs_total: number; logs_pending: number; logs_flagged: number }
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = 'accent',
}: {
  icon: React.ElementType
  label: string
  value: number | string
  sub?: string
  color?: 'accent' | 'gold' | 'green' | 'red'
}) {
  const colorMap = {
    accent: 'text-sentimi-accent bg-sentimi-accent/10',
    gold:   'text-sentimi-gold   bg-sentimi-gold/10',
    green:  'text-emerald-400    bg-emerald-400/10',
    red:    'text-red-400        bg-red-400/10',
  }

  return (
    <div className="sentimi-card flex items-start gap-4">
      <div className={`p-3 rounded-xl ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-sentimi-muted text-sm">{label}</p>
        <p className="text-sentimi-light text-2xl font-semibold mt-0.5">{value}</p>
        {sub && <p className="text-sentimi-muted text-xs mt-1">{sub}</p>}
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-sentimi-muted text-xs font-medium uppercase tracking-widest mb-3">
      {children}
    </h2>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.get('/admin/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(() => setError('Impossibile caricare le statistiche.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-fade-in">
      <PageHeader title="Dashboard" subtitle="Panoramica del sistema SENTIMI" />

      {error && (
        <div className="sentimi-card border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="sentimi-card h-24 animate-pulse bg-white/3" />
          ))}
        </div>
      ) : stats ? (
        <>
          <div>
            <SectionTitle>Contenuti</SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={MapPin} label="Luoghi totali"   value={stats.places.total}   sub={`${stats.places.active} attivi`}            color="accent" />
              <StatCard icon={MapPin} label="Luoghi attivi"   value={stats.places.active}  sub={`su ${stats.places.total}`}                  color="green"  />
              <StatCard icon={Image}  label="Opere totali"    value={stats.works.total}     sub={`${stats.works.validated} validate`}          color="gold"   />
              <StatCard icon={Image}  label="Opere validate"  value={stats.works.validated} sub={`${stats.works.total - stats.works.validated} da validare`} color="green" />
            </div>
          </div>

          <div>
            <SectionTitle>Sessioni</SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Clock}          label="Solo oggi"       value={stats.sessions.solo_today}  color="accent" />
              <StatCard icon={ActivitySquare} label="Solo totali"     value={stats.sessions.solo_total}  color="accent" />
              <StatCard icon={Users}          label="Live attive"     value={stats.sessions.live_active} color="green"  />
              <StatCard icon={Users}          label="Live totali"     value={stats.sessions.live_total}  color="gold"   />
            </div>
          </div>

          <div>
            <SectionTitle>Testi</SectionTitle>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <StatCard icon={Brain}         label="Testi proposti"   value={stats.ai.logs_total}   color="gold" />
              <StatCard icon={CheckCircle}   label="Da rivedere"   value={stats.ai.logs_pending} sub="in attesa di approvazione" color="accent" />
              <StatCard icon={AlertTriangle} label="Segnalati"   value={stats.ai.logs_flagged} sub="linguaggio da rivedere" color="red" />
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
