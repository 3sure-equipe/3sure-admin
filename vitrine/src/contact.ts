export type Contact = { whatsapp: string; instagram: string; email: string }

export function waNumber(raw: string) {
  const d = raw.replace(/\D/g, '')
  if (d.length === 10 || d.length === 11) return `55${d}`
  return /^55\d{10,11}$/.test(d) ? d : ''
}

/** Link de orçamento: WhatsApp se houver número, senão e-mail. */
export function quoteLink(c: Contact, text: string) {
  const n = waNumber(c.whatsapp)
  if (n) return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
  return `mailto:${c.email}?subject=${encodeURIComponent('Orçamento 3Sure')}&body=${encodeURIComponent(text)}`
}

export const igName = (raw: string) =>
  raw.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#]/)[0]
export const igLink = (raw: string) => (igName(raw) ? `https://instagram.com/${igName(raw)}` : '')

export const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : '')

export type Quote = { name: string; business: string; needs: string[]; note: string }
export const quoteMessage = (q: Quote) =>
  [
    'Olá! Quero um orçamento.',
    q.name.trim() && `Nome: ${q.name.trim()}`,
    q.business.trim() && `Negócio: ${q.business.trim()}`,
    q.needs.length > 0 && `Preciso de: ${q.needs.join(', ')}`,
    q.note.trim(),
  ]
    .filter(Boolean)
    .join('\n')

/** Tempo que falta até o fim do dia (Brasília). Vazio se não há data ou já acabou. */
export function countdown(endsOn: string | null, now: number) {
  if (!endsOn) return ''
  const min = Math.floor((Date.parse(`${endsOn}T23:59:59-03:00`) - now) / 60000)
  if (!(min >= 0)) return ''
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  return d > 0 ? `Termina em ${d} ${d === 1 ? 'dia' : 'dias'} e ${h}h` : `Termina em ${h}h ${min % 60}min`
}
