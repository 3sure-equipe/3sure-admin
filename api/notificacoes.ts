// Notificações no celular (Web Push) e e-mail diário de lembretes. Quem chama é o próprio banco (Supabase):
//  - todo dia às 7h (pg_cron) → { modo: 'diario' }        → resumo no celular + e-mail (demandas + ideias)
//  - quando um sócio cria algo → { modo: 'evento', activity } → aviso no celular
//  - botão "Enviar teste" do painel → { modo: 'teste', email } → notificação de teste
//  - botão "Enviar e-mail de teste" → { modo: 'email-teste', email } → e-mail do dia só para quem clicou
// A chave secreta, as chaves VAPID e a senha de app do Gmail ficam no banco (schema private);
// aqui não precisa configurar nada.
import webpush from 'web-push'
import nodemailer from 'nodemailer'
import { dailyNote, eventNote, partnerByEmail, PARTNERS, type Note, type Payload } from './_lib/push.js'
import { buildDigests, hasContent, renderEmail, type Digest } from './_lib/lembretes.js'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })

async function rpc(fn: string, args: Record<string, unknown>) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Faltam VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY na Vercel')
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify(args),
  })
  if (!r.ok) throw Object.assign(new Error(await r.text()), { status: r.status })
  return r.status === 204 ? null : r.json()
}

type Sent = { para: string; ok: boolean; erro?: string }

const configured = (v?: string | null) => !!v && !v.startsWith('COLE_')

async function sendPush(d: Payload, notes: Map<string, Note>, chave: string): Promise<Sent[]> {
  const enviados: Sent[] = []
  if (!notes.size) return enviados
  if (!configured(d.vapid_private)) return [{ para: 'celulares', ok: false, erro: 'Chave VAPID privada não configurada no banco' }]
  webpush.setVapidDetails('mailto:3sure.equipe@gmail.com', d.vapid_public, d.vapid_private)
  for (const s of d.subs) {
    const note = notes.get(s.email.toLowerCase())
    if (!note) continue
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(note), { TTL: 60 * 60 * 12, urgency: 'high' })
      enviados.push({ para: s.email, ok: true })
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) await rpc('push_forget', { p_key: chave, p_endpoint: s.endpoint }).catch(() => {})
      enviados.push({ para: s.email, ok: false, erro: String(code ?? (e as Error).message) })
    }
  }
  return enviados
}

async function sendEmails(d: Payload, digests: Digest[]): Promise<Sent[]> {
  if (!digests.length) return []
  const user = d.gmail_user ?? undefined
  const pass = d.gmail_app_password?.replace(/\s/g, '')
  if (!configured(user) || !configured(pass)) return [{ para: 'e-mail', ok: false, erro: 'Senha de app do Gmail não configurada no banco' }]
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  const site = (d.site_url || 'https://3sure-admin.vercel.app').replace(/\/$/, '')
  const enviados: Sent[] = []
  for (const dg of digests) {
    const m = renderEmail(dg, site)
    try {
      await transport.sendMail({ from: `3Sure · Lembretes <${user}>`, to: dg.partner.email, subject: m.subject, html: m.html, text: m.text })
      enviados.push({ para: dg.partner.email, ok: true })
    } catch (e) {
      enviados.push({ para: dg.partner.email, ok: false, erro: String((e as Error).message).slice(0, 200) })
    }
  }
  return enviados
}

async function handle(input: { chave?: string; modo?: string; activity?: string; email?: string }) {
  const chave = input.chave
  if (!chave) return json({ erro: 'Não autorizado' }, 401)
  const modo = input.modo ?? 'diario'
  const oneEmail = modo === 'teste' || modo === 'email-teste' ? input.email ?? null : null

  let d: Payload
  try {
    d = (await rpc('push_payload', { p_key: chave, p_activity: input.activity ?? null, p_email: oneEmail })) as Payload
  } catch (e) {
    const st = (e as { status?: number }).status
    return json({ erro: 'Falha ao ler o banco', detalhe: String((e as Error).message).slice(0, 300) }, st && st < 500 ? 401 : 502)
  }

  const digests = () => buildDigests(d.tasks ?? [], d.today, d.ideas_due ?? [], d.ideas_practice ?? [])

  if (modo === 'diario') {
    const notes = new Map<string, Note>()
    for (const p of PARTNERS) notes.set(p.email.toLowerCase(), dailyNote(d, p))
    const [celular, email] = await Promise.all([sendPush(d, notes, chave), sendEmails(d, digests().filter(hasContent))])
    return json({ ok: true, modo, data: d.today, celular, email })
  }

  if (modo === 'evento') {
    if (!d.activity) return json({ ok: true, ignorado: 'atividade não encontrada' })
    const n = eventNote(d.activity)
    if (!n) return json({ ok: true, ignorado: 'tipo sem aviso' })
    const notes = new Map<string, Note>()
    for (const p of PARTNERS) if (p.id !== d.activity.actor) notes.set(p.email.toLowerCase(), n)
    return json({ ok: true, modo, celular: await sendPush(d, notes, chave) })
  }

  const p = input.email ? partnerByEmail(input.email) : undefined
  if (modo === 'teste') {
    if (!p) return json({ erro: 'Sócio não encontrado' }, 400)
    const notes = new Map<string, Note>([[p.email.toLowerCase(), { title: '✅ Notificações ativadas', body: `Tudo certo, ${p.short}! Todo dia às 7h chega aqui o resumo do dia.`, url: '/', tag: 'teste' }]])
    return json({ ok: true, modo, celular: await sendPush(d, notes, chave) })
  }
  if (modo === 'email-teste') {
    if (!p) return json({ erro: 'Sócio não encontrado' }, 400)
    return json({ ok: true, modo, email: await sendEmails(d, digests().filter((x) => x.partner.id === p.id)) })
  }
  return json({ erro: 'modo inválido' }, 400)
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, string>
  return handle(body)
}

export async function GET(req: Request) {
  const u = new URL(req.url)
  return handle({ chave: u.searchParams.get('chave') ?? undefined, modo: u.searchParams.get('modo') ?? 'diario', email: u.searchParams.get('email') ?? undefined })
}
