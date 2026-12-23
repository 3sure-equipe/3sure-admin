import { createContext, useContext } from 'react'
import type { Contact } from './contact.ts'

export type Project = { id: string; name: string; segment: string; url: string; kind: 'cliente' | 'demonstracao'; text: string; image: string; featured: boolean }
export type Promo = {
  id: string
  title: string
  highlight: string
  description: string
  theme: 'padrao' | 'black_friday' | 'natal' | 'ano_novo' | 'especial'
  ends_on: string | null
  message: string
}
export type Data = { projects: Project[]; promotions: Promo[]; contact: Contact }

/** Amostra só para desenvolvimento e prévia. Nunca entra no site publicado. */
export const DEMO = import.meta.env.DEV || import.meta.env.VITE_DEMO === '1'

const EMAIL = '3sure.equipe@gmail.com'
export const BASE: Data = { projects: [], promotions: [], contact: { whatsapp: '', instagram: '', email: EMAIL } }
const CACHE = '3sure-vitrine'

export function cached(): Data | null {
  try {
    const d = JSON.parse(localStorage.getItem(CACHE) ?? 'null') as Data | null
    // Promoções não vêm da cópia salva: poderiam já ter acabado
    return d && { ...d, promotions: [] }
  } catch {
    return null
  }
}

export async function load(): Promise<Data> {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!url || !key) {
    if (DEMO) return (await import('./demo.ts')).demo
    throw new Error('Variáveis do Supabase não configuradas')
  }
  const r = await fetch(`${url}/rest/v1/rpc/vitrine_publica`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(10000),
  })
  if (!r.ok) throw new Error(`Vitrine: ${r.status}`)
  const d = (await r.json()) as Data
  const data = { ...d, contact: { ...d.contact, email: d.contact.email || EMAIL } }
  try {
    localStorage.setItem(CACHE, JSON.stringify(data))
  } catch {
    /* navegação privada */
  }
  return data
}

export const DataCtx = createContext<{ data: Data; status: 'loading' | 'ok' | 'error' }>({ data: BASE, status: 'loading' })
export const useData = () => useContext(DataCtx)
