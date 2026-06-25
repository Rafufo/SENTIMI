import { useEffect, useState } from 'react'
import { BarChart3, Heart, TrendingUp } from 'lucide-react'
import api from '@/api/client'

interface WordCount { word: string; count: number }
interface EmotionCount { emotion: string; color: string; count: number }
interface TrendPoint { date: string; count: number }

export default function AnalyticsPage() {
  const [words, setWords] = useState<WordCount[]>([])
  const [emotions, setEmotions] = useState<EmotionCount[]>([])
  const [trend, setTrend] = useState<{ solo: TrendPoint[]; live: TrendPoint[] }>({ solo: [], live: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get<{ data: WordCount[] }>('/admin/analytics/final-words'),
      api.get<{ data: EmotionCount[] }>('/admin/analytics/emotion-distribution'),
      api.get<{ solo: TrendPoint[]; live: TrendPoint[] }>('/admin/analytics/session-trend'),
    ]).then(([w, e, t]) => {
      setWords(w.data.data)
      setEmotions(e.data.data)
      setTrend(t.data)
    }).finally(() => setLoading(false))
  }, [])

  const maxWordCount = words[0]?.count ?? 1
  const maxEmotionCount = emotions[0]?.count ?? 1

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-sentimi-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl text-sentimi-light">Analytics</h1>
        <p className="text-sentimi-muted text-sm mt-1">Parole finali, emozioni dominanti e trend sessioni</p>
      </div>

      {/* Parole finali */}
      <section className="sentimi-card">
        <div className="flex items-center gap-2 mb-5">
          <BarChart3 size={18} className="text-sentimi-accent" />
          <h2 className="font-serif text-sentimi-light text-lg">Parole finali più usate</h2>
        </div>
        {words.length === 0 ? (
          <p className="text-sentimi-muted text-sm">Nessuna parola finale registrata ancora.</p>
        ) : (
          <div className="space-y-2.5">
            {words.slice(0, 20).map((w) => (
              <div key={w.word} className="flex items-center gap-3">
                <span className="text-sentimi-light text-sm w-32 truncate font-serif italic">{w.word}</span>
                <div className="flex-1 h-5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sentimi-accent/70 rounded-full transition-all duration-500"
                    style={{ width: `${(w.count / maxWordCount) * 100}%` }}
                  />
                </div>
                <span className="text-sentimi-muted text-xs w-8 text-right">{w.count}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Emozioni dominanti */}
      <section className="sentimi-card">
        <div className="flex items-center gap-2 mb-5">
          <Heart size={18} className="text-sentimi-accent" />
          <h2 className="font-serif text-sentimi-light text-lg">Emozioni dominanti</h2>
        </div>
        {emotions.length === 0 ? (
          <p className="text-sentimi-muted text-sm">Nessuna sessione completata ancora.</p>
        ) : (
          <div className="space-y-2.5">
            {emotions.map((e) => (
              <div key={e.emotion} className="flex items-center gap-3">
                <span className="text-sentimi-light text-sm w-32 truncate capitalize">{e.emotion}</span>
                <div className="flex-1 h-5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(e.count / maxEmotionCount) * 100}%`,
                      backgroundColor: e.color + 'bb',
                    }}
                  />
                </div>
                <span className="text-sentimi-muted text-xs w-8 text-right">{e.count}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trend 30 giorni */}
      <section className="sentimi-card">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={18} className="text-sentimi-accent" />
          <h2 className="font-serif text-sentimi-light text-lg">Sessioni ultimi 30 giorni</h2>
        </div>
        {trend.solo.length === 0 && trend.live.length === 0 ? (
          <p className="text-sentimi-muted text-sm">Nessuna sessione negli ultimi 30 giorni.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-sentimi-muted border-b border-white/10">
                  <th className="text-left pb-2 font-normal">Data</th>
                  <th className="text-right pb-2 font-normal">Solo</th>
                  <th className="text-right pb-2 font-normal">Live</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(
                  new Set([...trend.solo.map((s) => s.date), ...trend.live.map((l) => l.date)]).values()
                ).sort().reverse().map((date) => {
                  const soloCount = trend.solo.find((s) => s.date === date)?.count ?? 0
                  const liveCount = trend.live.find((l) => l.date === date)?.count ?? 0
                  return (
                    <tr key={date} className="border-b border-white/5 hover:bg-white/3">
                      <td className="py-2 text-sentimi-muted">{date}</td>
                      <td className="py-2 text-right text-sentimi-accent">{soloCount > 0 ? soloCount : '—'}</td>
                      <td className="py-2 text-right text-sentimi-gold">{liveCount > 0 ? liveCount : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
