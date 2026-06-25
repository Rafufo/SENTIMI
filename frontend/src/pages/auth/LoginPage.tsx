import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/sessionStore'
import SentimiLogo from '@/components/SentimiLogo'
import LoadingSpinner from '@/components/LoadingSpinner'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { data } = await authApi.login(email, password)
      login(data.user, data.token)
      const roles = data.user.roles
      if (roles.includes('admin') || roles.includes('curator')) navigate('/admin/places')
      else if (roles.includes('internal_guide')) navigate('/guide')
      else if (roles.includes('group_leader')) navigate('/leader')
      else navigate('/')
    } catch {
      setError('Email o password non corretti.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-6 gap-8">
      <SentimiLogo size="md" />

      <form
        onSubmit={handleLogin}
        className="sentimi-card w-full max-w-sm space-y-4 animate-slide-up"
      >
        <h2 className="font-sans font-semibold text-xl text-sentimi-deep">Accesso</h2>

        <div className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="sentimi-input"
            autoComplete="email"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="sentimi-input"
            autoComplete="current-password"
          />
        </div>

        {error && <p className="text-red-500 text-sm font-body">{error}</p>}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <button
            type="submit"
            className="sentimi-btn-primary w-full flex items-center justify-center gap-2"
          >
            <LogIn size={18} />
            Accedi
          </button>
        )}
      </form>

      <button
        onClick={() => navigate('/')}
        className="text-sentimi-muted text-sm hover:text-sentimi-deep transition-colors font-body"
      >
        ← Torna alla home
      </button>
    </div>
  )
}
