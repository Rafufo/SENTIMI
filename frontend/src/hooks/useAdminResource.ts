import { useState, useEffect, useCallback } from 'react'
import api from '@/api/client'
import { useToastStore } from '@/store/sessionStore'

interface UseAdminResourceOptions {
  url: string
  params?: Record<string, string | number>
}

export function useAdminResource<T>(options: UseAdminResourceOptions) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const toast = useToastStore()

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get(options.url, { params: options.params })
      setData(res.data?.data ?? res.data)
    } catch {
      const msg = 'Errore nel caricamento dei dati.'
      setError(msg)
      toast.add(msg, 'error')
    } finally {
      setLoading(false)
    }
  }, [options.url, JSON.stringify(options.params)]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchData() }, [fetchData])

  const create = async (payload: Partial<T>): Promise<T | null> => {
    try {
      const res = await api.post(options.url, payload)
      await fetchData()
      toast.add('Elemento creato con successo.', 'success')
      return res.data
    } catch (err: unknown) {
      const msg = extractError(err, 'Errore nella creazione.')
      toast.add(msg, 'error')
      return null
    }
  }

  const update = async (id: number, payload: Partial<T>): Promise<T | null> => {
    try {
      const res = await api.put(`${options.url}/${id}`, payload)
      await fetchData()
      toast.add('Modifiche salvate.', 'success')
      return res.data
    } catch (err: unknown) {
      const msg = extractError(err, 'Errore nel salvataggio.')
      toast.add(msg, 'error')
      return null
    }
  }

  const remove = async (id: number): Promise<boolean> => {
    if (!confirm('Eliminare questo elemento?')) return false
    try {
      await api.delete(`${options.url}/${id}`)
      await fetchData()
      toast.add('Elemento eliminato.', 'info')
      return true
    } catch (err: unknown) {
      const msg = extractError(err, 'Errore nell\'eliminazione.')
      toast.add(msg, 'error')
      return false
    }
  }

  return { data, loading, error, refetch: fetchData, create, update, remove }
}

function extractError(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null) {
    const e = err as { response?: { data?: { message?: string } } }
    if (e.response?.data?.message) return e.response.data.message
  }
  return fallback
}
