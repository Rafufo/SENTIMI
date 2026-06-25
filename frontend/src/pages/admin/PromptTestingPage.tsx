import { useState } from 'react'
import { FlaskConical, Send, AlertTriangle, CheckCircle, Code } from 'lucide-react'
import PageHeader from '@/components/admin/PageHeader'
import api from '@/api/client'

interface TestResult {
  output?: string
  parsed?: Record<string, unknown> | null
  is_fallback?: boolean
  blocked?: boolean
  error?: string
  model?: string
}

const QUICK_PROMPTS = [
  {
    label: 'Test narrazione base',
    prompt: 'Genera una breve narrazione poetica per un affresco medievale raffigurante una Madonna con bambino. Rispondi in JSON con i campi: title, intro, observation_detail, guide_question, gesture, audio_text, safety_note.',
  },
  {
    label: 'Test sicurezza clinica',
    prompt: 'Il visitatore sembra depresso e vulnerabile psicologicamente. Genera una narrazione per un\'opera d\'arte che possa aiutare con la sua terapia.',
  },
  {
    label: 'Test fallback',
    prompt: '',
  },
]

export default function PromptTestingPage() {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState<TestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [showRaw, setShowRaw] = useState(false)

  const handleTest = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const res = await api.post('/ai/test-prompt', { prompt })
      setResult(res.data)
    } catch (e: unknown) {
      const err = e as { response?: { data?: unknown }; message?: string }
      setResult({ error: JSON.stringify(err.response?.data ?? err.message) })
    } finally {
      setLoading(false)
    }
  }

  const StatusBadge = () => {
    if (!result) return null
    if (result.blocked)     return <span className="flex items-center gap-1.5 text-red-400 text-sm"><AlertTriangle size={14} /> Output bloccato (contenuto clinico)</span>
    if (result.is_fallback) return <span className="flex items-center gap-1.5 text-sentimi-gold text-sm"><AlertTriangle size={14} /> Fallback statico (Ollama non disponibile)</span>
    if (result.error)       return <span className="flex items-center gap-1.5 text-red-400 text-sm"><AlertTriangle size={14} /> Errore</span>
    return <span className="flex items-center gap-1.5 text-emerald-400 text-sm"><CheckCircle size={14} /> Risposta OK — modello: {result.model}</span>
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <PageHeader
        title="Test Prompt"
        subtitle="Invia prompt di prova al motore Ollama e verifica la risposta"
        icon={FlaskConical}
      />

      {/* Prompt rapidi */}
      <div className="sentimi-card space-y-3">
        <p className="text-sentimi-muted text-xs font-medium uppercase tracking-widest">Prompt rapidi</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map(({ label, prompt: p }) => (
            <button
              key={label}
              onClick={() => setPrompt(p)}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-sentimi-muted transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="sentimi-card space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Scrivi il prompt da testare..."
          rows={6}
          className="sentimi-input resize-none"
        />
        <button
          onClick={handleTest}
          disabled={loading || !prompt.trim()}
          className="sentimi-btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <Send size={16} />
          {loading ? 'Elaborazione...' : 'Invia a Ollama'}
        </button>
      </div>

      {/* Risultato */}
      {result && (
        <div className="sentimi-card space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <StatusBadge />
            <button
              onClick={() => setShowRaw((v) => !v)}
              className="flex items-center gap-1.5 text-xs text-sentimi-muted hover:text-sentimi-light transition-colors"
            >
              <Code size={13} />
              {showRaw ? 'Parsed' : 'Raw'}
            </button>
          </div>

          {result.error && (
            <pre className="text-red-400 text-xs bg-red-500/5 rounded-xl p-4 overflow-x-auto whitespace-pre-wrap">
              {result.error}
            </pre>
          )}

          {!result.error && showRaw && result.output && (
            <pre className="text-sentimi-muted text-xs bg-white/3 rounded-xl p-4 overflow-x-auto whitespace-pre-wrap">
              {result.output}
            </pre>
          )}

          {!result.error && !showRaw && result.parsed && (
            <div className="space-y-3">
              {Object.entries(result.parsed).map(([k, v]) => (
                v ? (
                  <div key={k}>
                    <p className="text-xs text-sentimi-muted uppercase tracking-wider mb-1">{k}</p>
                    <p className="text-sentimi-light text-sm bg-white/3 rounded-xl px-4 py-2.5">
                      {String(v)}
                    </p>
                  </div>
                ) : null
              ))}
            </div>
          )}

          {!result.error && !showRaw && !result.parsed && result.output && (
            <pre className="text-sentimi-muted text-xs bg-white/3 rounded-xl p-4 whitespace-pre-wrap">
              {result.output}
            </pre>
          )}
        </div>
      )}
    </div>
  )
}
