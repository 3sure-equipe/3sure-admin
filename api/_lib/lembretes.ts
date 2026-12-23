// E-mail diário de lembretes: demandas da Agenda + ideias do mural (sem dependências de servidor).
import { PARTNERS, type Partner } from '../../src/config/partners.js'

export type TaskRow = {
  id?: string
  title: string
  description: string | null
  due_date: string | null
  due_time: string | null
  assignee: string | null
  priority: 'baixa' | 'media' | 'alta' | string
  category: string | null
  done?: boolean
}

export type IdeaRow = {
  title: string
  description: string | null
  category: string | null
  status: string
  remind_on?: string | null
  pinned?: boolean
  votes?: number
}

export type Digest = {
  partner: Partner
  late: TaskRow[]
  today: TaskRow[]
  tomorrow: TaskRow[]
  ideasDue: IdeaRow[]
  ideasPractice: IdeaRow[]
}

/** Data de hoje no fuso de Brasília (YYYY-MM-DD) */
export function todayBR(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(iso: string, n: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + n))
  return dt.toISOString().slice(0, 10)
}

const byTime = (a: TaskRow, b: TaskRow) =>
  (a.due_date ?? '').localeCompare(b.due_date ?? '') || (a.due_time ?? '99').localeCompare(b.due_time ?? '99')

/** Monta o e-mail de cada sócio: demandas dele (ou de todos) + ideias (iguais para os 3). */
export function buildDigests(tasks: TaskRow[], today: string, ideasDue: IdeaRow[] = [], ideasPractice: IdeaRow[] = []): Digest[] {
  const tomorrow = addDays(today, 1)
  const open = tasks.filter((t) => !t.done && t.due_date && t.due_date <= tomorrow).sort(byTime)
  return PARTNERS.map((partner) => {
    const mine = open.filter((t) => t.assignee === partner.id || t.assignee === 'todos' || !t.assignee)
    return {
      partner,
      late: mine.filter((t) => t.due_date! < today),
      today: mine.filter((t) => t.due_date === today),
      tomorrow: mine.filter((t) => t.due_date === tomorrow),
      ideasDue,
      ideasPractice,
    }
  })
}

export const hasContent = (d: Digest) => d.late.length + d.today.length + d.tomorrow.length + d.ideasDue.length + d.ideasPractice.length > 0

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const fmt = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' })
}

const PRIO: Record<string, { label: string; color: string }> = {
  alta: { label: 'Alta', color: '#e5574f' },
  media: { label: 'Média', color: '#e3a33a' },
  baixa: { label: 'Baixa', color: '#8e8e93' },
}

const IDEA_CAT: Record<string, string> = {
  produto: 'Produto',
  marketing: 'Marketing',
  vendas: 'Vendas',
  operacao: 'Operação',
  tecnologia: 'Tecnologia',
  outro: 'Outro',
}
const IDEA_STATUS: Record<string, string> = { nova: 'Nova', avaliando: 'Avaliando', aprovada: 'Aprovada', feita: 'Feita', arquivada: 'Arquivada' }

const box = (rows: string) =>
  `<table width="100%" cellpadding="0" cellspacing="0" style="background:#121213;border:1px solid #26262a;border-radius:12px;border-collapse:separate;overflow:hidden;">${rows}</table>`

const heading = (title: string, color: string, n: number) =>
  `<div style="margin:22px 0 8px;font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${color};">${title} (${n})</div>`

function taskSection(title: string, color: string, list: TaskRow[]) {
  if (!list.length) return ''
  const rows = list
    .map((t) => {
      const p = PRIO[t.priority] ?? PRIO.media
      const when = `${fmt(t.due_date!)}${t.due_time ? ' · ' + t.due_time.slice(0, 5) : ''}`
      const who = t.assignee === 'todos' ? ' · Todos os sócios' : ''
      return `
      <tr><td style="padding:12px 16px;border-bottom:1px solid #26262a;">
        <div style="font-size:15px;font-weight:700;color:#f4f1ea;">${esc(t.title)}</div>
        <div style="font-size:12px;color:#9a968e;margin-top:4px;">
          <span style="color:${p.color};">●</span> ${p.label} · ${when}${t.category ? ' · ' + esc(t.category) : ''}${who}
        </div>
        ${t.description ? `<div style="font-size:13px;color:#b9b5ac;margin-top:6px;">${esc(t.description.slice(0, 200))}</div>` : ''}
      </td></tr>`
    })
    .join('')
  return heading(title, color, list.length) + box(rows)
}

function ideaSection(title: string, color: string, list: IdeaRow[], showDate: boolean) {
  if (!list.length) return ''
  const rows = list
    .map((i) => {
      const meta = [
        i.pinned ? '📌 Fixada' : '',
        IDEA_STATUS[i.status] ?? i.status,
        i.category ? IDEA_CAT[i.category] ?? i.category : '',
        typeof i.votes === 'number' && i.votes > 0 ? `👍 ${i.votes}` : '',
        showDate && i.remind_on ? `lembrete ${fmt(i.remind_on)}` : '',
      ]
        .filter(Boolean)
        .join(' · ')
      return `
      <tr><td style="padding:12px 16px;border-bottom:1px solid #26262a;">
        <div style="font-size:15px;font-weight:700;color:#f4f1ea;">💡 ${esc(i.title)}</div>
        <div style="font-size:12px;color:#9a968e;margin-top:4px;">${esc(meta)}</div>
        ${i.description ? `<div style="font-size:13px;color:#b9b5ac;margin-top:6px;">${esc(i.description.slice(0, 240))}</div>` : ''}
      </td></tr>`
    })
    .join('')
  return heading(title, color, list.length) + box(rows)
}

export function renderEmail(d: Digest, siteUrl: string) {
  const tasks = d.late.length + d.today.length + d.tomorrow.length
  const ideas = d.ideasDue.length + d.ideasPractice.length

  const parts: string[] = []
  if (d.late.length) parts.push(`${d.late.length} atrasada${d.late.length > 1 ? 's' : ''}`)
  if (d.today.length) parts.push(`${d.today.length} para hoje`)
  if (d.tomorrow.length) parts.push(`${d.tomorrow.length} para amanhã`)
  if (ideas) parts.push(`${ideas} ideia${ideas > 1 ? 's' : ''}`)
  const subject = parts.length ? `⏰ 3Sure · ${parts.join(', ')}` : '☀️ 3Sure · Nada pendente hoje'

  const intro = tasks
    ? `Você tem <b style="color:#f4f1ea;">${tasks} ${tasks === 1 ? 'demanda' : 'demandas'}</b> no radar da agenda${ideas ? ` e <b style="color:#f4f1ea;">${ideas} ${ideas === 1 ? 'ideia' : 'ideias'}</b> para lembrar` : ''}.`
    : ideas
      ? `Nenhuma demanda vencendo, mas tem <b style="color:#f4f1ea;">${ideas} ${ideas === 1 ? 'ideia' : 'ideias'}</b> esperando para sair do papel.`
      : 'Nada pendente na agenda nem no mural de ideias. Bom dia de vendas! 🚀'

  const html = `<!doctype html><html><body style="margin:0;background:#050505;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:28px 18px;">
    <div style="text-align:center;padding-bottom:18px;border-bottom:1px solid #26262a;">
      <img src="${siteUrl}/logo-full-t.png" alt="3Sure" width="180" style="width:180px;height:auto;">
    </div>
    <h1 style="font-size:20px;color:#f4f1ea;margin:24px 0 6px;font-weight:700;">Bom dia, <span style="color:#e6c06a;">${esc(d.partner.short)}</span>!</h1>
    <p style="color:#b9b5ac;font-size:14px;margin:0;">${intro}</p>
    ${taskSection('⚠ Atrasadas', '#e5574f', d.late)}
    ${taskSection('Hoje', '#e6c06a', d.today)}
    ${taskSection('Amanhã', '#b9b5ac', d.tomorrow)}
    ${ideaSection('🔔 Ideias para lembrar hoje', '#e6c06a', d.ideasDue, true)}
    ${ideaSection('🚀 Ideias para pôr em prática', '#5b8fd0', d.ideasPractice, false)}
    <div style="text-align:center;margin:28px 0 10px;">
      <a href="${siteUrl}/agenda" style="display:inline-block;background:#d8a94e;background-image:linear-gradient(135deg,#8a5e1e,#d8a94e 30%,#fbeec0 50%,#d4a24c 70%,#8a5e1e);color:#1a1206;text-decoration:none;font-weight:800;padding:13px 22px;border-radius:10px;font-size:14px;margin:4px;">Abrir a agenda</a>
      ${ideas ? `<a href="${siteUrl}/ideias" style="display:inline-block;background:#19191b;border:1px solid #35353a;color:#f4f1ea;text-decoration:none;font-weight:800;padding:12px 22px;border-radius:10px;font-size:14px;margin:4px;">Ver o mural de ideias</a>` : ''}
    </div>
    <p style="text-align:center;color:#6f6c66;font-size:11px;letter-spacing:3px;margin-top:28px;">TECNOLOGIA E INOVAÇÃO</p>
  </div></body></html>`

  const line = (t: TaskRow) => `- ${t.title} (${fmt(t.due_date!)}${t.due_time ? ' ' + t.due_time.slice(0, 5) : ''})`
  const text = [
    `Bom dia, ${d.partner.short}!`,
    ...(d.late.length ? ['', 'ATRASADAS', ...d.late.map(line)] : []),
    ...(d.today.length ? ['', 'HOJE', ...d.today.map(line)] : []),
    ...(d.tomorrow.length ? ['', 'AMANHÃ', ...d.tomorrow.map(line)] : []),
    ...(d.ideasDue.length ? ['', 'IDEIAS PARA LEMBRAR HOJE', ...d.ideasDue.map((i) => `- ${i.title}`)] : []),
    ...(d.ideasPractice.length ? ['', 'IDEIAS PARA PÔR EM PRÁTICA', ...d.ideasPractice.map((i) => `- ${i.title}`)] : []),
    ...(tasks + ideas === 0 ? ['', 'Nada pendente hoje.'] : []),
    '',
    `Abrir o painel: ${siteUrl}`,
  ].join('\n')

  return { subject, html, text }
}
