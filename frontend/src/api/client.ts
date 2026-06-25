import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

// Inietta il token Sanctum se presente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sentimi_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Gestione errori globale
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Redirect al login solo se c'era un token (sessione admin/guida scaduta)
    // Non redirigere visitatori anonimi che non hanno token
    if (error.response?.status === 401 && localStorage.getItem('sentimi_token')) {
      localStorage.removeItem('sentimi_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
