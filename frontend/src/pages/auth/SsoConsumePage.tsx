import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '@/api/endpoints'
import { useAuthStore } from '@/store/sessionStore'
import LoadingSpinner from '@/components/LoadingSpinner'

// Atterraggio del ponte SSO da BCplatform: consuma il token in query string e
// logga l'utente senza passare da un form di login/registrazione.
export default function SsoConsumePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [error, setError] = useState<string | null>(null)
  const consumed = useRef(false)

  useEffect(() => {
    if (consumed.current) return
    consumed.current = true

    const token = searchParams.get('token')
    if (!token) {
      setError('Token SSO mancante.')
      return
    }

    authApi.ssoConsume(token)
      .then(({ data }) => {
        login(data.user, data.token)
        const roles = data.user.roles
        if (roles.includes('admin') || roles.includes('curator')) navigate('/admin/dashboard', { replace: true })
        else if (roles.includes('internal_guide')) navigate('/guide', { replace: true })
        else if (roles.includes('group_leader')) navigate('/leader', { replace: true })
        else navigate('/', { replace: true })
      })
      .catch(() => setError('Accesso non riuscito: token SSO scaduto o non valido.'))
  }, [searchParams, login, navigate])

  return (
    <div className="min-h-screen bg-sentimi-gradient-warm flex flex-col items-center justify-center p-6 gap-4">
      {error ? (
        <>
          <p className="text-red-500 text-sm font-body">{error}</p>
          <button
            onClick={() => navigate('/login', { replace: true })}
            className="sentimi-btn-primary"
          >
            Vai al login
          </button>
        </>
      ) : (
        <LoadingSpinner />
      )}
    </div>
  )
}
