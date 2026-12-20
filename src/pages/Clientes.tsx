import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AtSign, MessageCircle, Plus, Search, Trash2, Users, Globe, Wallet, UserCheck, Nfc } from 'lucide-react'
import { PageHead } from '../components/Layout'
import { Avatar, Empty, Field, Kpi, Modal, PartnerSelect, useForm, useRun } from '../components/ui'
import { insert, remove, update, useTable } from '../lib/db'
import { brl, fmtDate, today, waLink } from '../lib/format'
import { SEGMENTS, SERVICES, serviceLabel } from '../lib/options'
import { mrr } from '../lib/finance'
import type { Client, ClientStatus } from '../lib/types'
import { useAuth } from '../lib/auth'

const STATUS: { id: ClientStatus; label: string; cls: string }[] = [
  { id: 'ativo', label: 'Ativo', cls: 'ok' },
  { id: 'pausado', label: 'Pausado', cls: 'warn' },
  { id: 'encerrado', label: 'Encerrado', cls: 'bad' },
]

export function Clientes() {
  const { rows, loaded } = useTable('clients')
  const sales = useTable('nfc_sales').rows
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<ClientStatus | 'todos'>('ativo')
  const [editing, setEditing] = useState<Client | 'new' | null>(null)

  useEffect(() => {
    const id = params.get('id')
    if (id && rows.length) {
      const c = rows.find((r) => r.id === id)
      if (c) setEditing(c)
      setParams({}, { replace: true })
    }
  }, [params, rows, setParams])

  const list = useMemo(() => {
    const s = q.toLowerCase()
    return rows
      .filter((c) => status === 'todos' || c.status === status)
      .filter((c) => !s || [c.name, c.contact_name, c.instagram, c.segment, c.city].some((x) => x?.toLowerCase().includes(s)))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [rows, q, status])

  const ativos = rows.filter((c) => c.status === 'ativo')
  const nfcByClient = (id: string) => sales.filter((s) => s.client_id === id).reduce((a, s) => a + Number(s.quantity), 0)

  return (
    <>
      <PageHead
        title="Clientes"
        sub="Todos os clientes da 3Sure, serviços contratados e mensalidades."
        actions={
          <button className="btn primary" onClick={() => setEditing('new')}>
            <Plus size={17} /> Novo cliente
          </button>
        }
      />

      <div className="grid kpis" style={{ marginBottom: 20 }}>
        <Kpi icon={<UserCheck size={16} />} label="Clientes ativos" value={ativos.length} sub={`${rows.length} cadastrados no total`} />
        <Kpi icon={<Wallet size={16} />} label="Receita recorrente (MRR)" value={brl(mrr(rows))} sub="soma das mensalidades ativas" highlight />
        <Kpi
          icon={<Globe size={16} />}
          label="Ticket médio"
          value={brl(ativos.length ? mrr(rows) / ativos.length : 0)}
          sub="mensalidade média por cliente"
        />
        <Kpi icon={<Nfc size={16} />} label="Com plaquinha NFC" value={ativos.filter((c) => c.services?.includes('nfc')).length} sub="clientes ativos" />
      </div>

      <div className="toolbar">
        <div className="search field">
          <Search size={16} />
          <input placeholder="Buscar por nome, contato, @instagram…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="seg">
          {[{ id: 'todos', label: 'Todos' }, ...STATUS].map((s) => (
            <button key={s.id} className={status === s.id ? 'on' : ''} onClick={() => setStatus(s.id as ClientStatus | 'todos')}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loaded && list.length === 0 ? (
        <div className="card">
          <Empty
            icon={<Users size={34} />}
            title={rows.length ? 'Nenhum cliente neste filtro' : 'Nenhum cliente cadastrado ainda'}
            text="Cadastre o primeiro cliente ativo da 3Sure."
            action={
              <button className="btn primary" onClick={() => setEditing('new')}>
                <Plus size={16} /> Novo cliente
              </button>
            }
          />
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Serviços</th>
                <th>Contato</th>
                <th className="num">Mensalidade</th>
                <th>Desde</th>
                <th>Resp.</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => {
                const st = STATUS.find((s) => s.id === c.status)!
                const nfc = nfcByClient(c.id)
                return (
                  <tr key={c.id} className="clickable" onClick={() => setEditing(c)}>
                    <td>
                      <b>{c.name}</b>
                      <div className="small muted">
                        {[c.segment, c.city].filter(Boolean).join(' · ')}
                        {nfc > 0 && ` · ${nfc} NFC`}
                      </div>
                    </td>
                    <td>
                      <div className="chips" style={{ gap: 4 }}>
                        {(c.services ?? []).map((s) => (
                          <span key={s} className="badge gold">
                            {serviceLabel(s)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="row" style={{ gap: 6 }}>
                        <span className="small">{c.contact_name}</span>
                        {c.phone && (
                          <a className="btn icon sm" href={waLink(c.phone)} target="_blank" rel="noreferrer" title="WhatsApp">
                            <MessageCircle size={15} />
                          </a>
                        )}
                        {c.instagram && (
                          <a
                            className="btn icon sm"
                            href={`https://instagram.com/${c.instagram.replace('@', '')}`}
                            target="_blank"
                            rel="noreferrer"
                            title="AtSign"
                          >
                            <AtSign size={15} />
                          </a>
                        )}
                        {c.site_url && (
                          <a className="btn icon sm" href={c.site_url} target="_blank" rel="noreferrer" title="Site">
                            <Globe size={15} />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="num">
                      {brl(c.monthly_fee)}
                      {c.billing_day ? <div className="small muted">dia {c.billing_day}</div> : null}
                    </td>
                    <td className="small">{fmtDate(c.start_date, { month: 'short', year: '2-digit' })}</td>
                    <td>
                      <Avatar id={c.owner} sm />
                    </td>
                    <td>
                      <span className={`badge ${st.cls}`}>{st.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing && <ClientForm client={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  )
}

export function ClientForm({ client, onClose, prefill }: { client: Client | null; onClose: () => void; prefill?: Partial<Client> }) {
  const run = useRun()
  const { partner } = useAuth()
  const { v, set, bind } = useForm<Partial<Client>>(
    client ?? {
      name: '',
      contact_name: '',
      segment: '',
      phone: '',
      email: '',
      instagram: '',
      city: 'Porto Alegre',
      services: ['site'],
      monthly_fee: 0,
      setup_fee: 0,
      start_date: today(),
      billing_day: 10,
      status: 'ativo',
      site_url: '',
      owner: partner?.id ?? null,
      notes: '',
      ...prefill,
    },
  )

  const toggle = (s: string) => set('services')(v.services?.includes(s) ? v.services.filter((x) => x !== s) : [...(v.services ?? []), s])

  const save = async () => {
    if (!v.name?.trim()) return
    const payload = { ...v, monthly_fee: Number(v.monthly_fee) || 0, setup_fee: Number(v.setup_fee) || 0, billing_day: Number(v.billing_day) || null }
    const ok = await run(
      () => (client ? update('clients', client.id, payload) : insert('clients', payload)),
      client ? 'Cliente atualizado' : 'Cliente cadastrado',
    )
    if (ok) onClose()
  }

  return (
    <Modal
      title={client ? client.name : 'Novo cliente'}
      onClose={onClose}
      wide
      footer={
        <>
          {client && (
            <button
              className="btn danger"
              style={{ marginRight: 'auto' }}
              onClick={async () => {
                if (confirm(`Excluir o cliente "${client.name}"?`) && (await run(() => remove('clients', client.id), 'Cliente excluído'))) onClose()
              }}
            >
              <Trash2 size={16} /> Excluir
            </button>
          )}
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save} disabled={!v.name?.trim()}>
            Salvar
          </button>
        </>
      }
    >
      <div className="form">
        <Field label="Nome da empresa *">
          <input autoFocus {...bind('name')} />
        </Field>
        <Field label="Segmento">
          <select {...bind('segment')}>
            <option value="">—</option>
            {SEGMENTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Pessoa de contato">
          <input {...bind('contact_name')} />
        </Field>
        <Field label="WhatsApp / telefone">
          <input inputMode="tel" placeholder="51 99999-9999" {...bind('phone')} />
        </Field>
        <Field label="AtSign">
          <input placeholder="@empresa" {...bind('instagram')} />
        </Field>
        <Field label="E-mail">
          <input type="email" {...bind('email')} />
        </Field>
        <Field label="Cidade">
          <input {...bind('city')} />
        </Field>
        <Field label="Link do site entregue">
          <input placeholder="https://" {...bind('site_url')} />
        </Field>
        <Field label="Serviços contratados" full>
          <div className="chips">
            {SERVICES.map((s) => (
              <button type="button" key={s.id} className={`chip${v.services?.includes(s.id) ? ' on' : ''}`} onClick={() => toggle(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Mensalidade (R$)">
          <input type="number" min={0} step="0.01" {...bind('monthly_fee', 'number')} />
        </Field>
        <Field label="Valor de implantação (R$)">
          <input type="number" min={0} step="0.01" {...bind('setup_fee', 'number')} />
        </Field>
        <Field label="Cliente desde">
          <input type="date" {...bind('start_date')} />
        </Field>
        <Field label="Dia de cobrança">
          <input type="number" min={1} max={31} {...bind('billing_day', 'number')} />
        </Field>
        <Field label="Status">
          <select {...bind('status')}>
            {STATUS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sócio responsável">
          <PartnerSelect value={v.owner ?? null} onChange={set('owner')} allowNone />
        </Field>
        <Field label="Observações" full>
          <textarea placeholder="Acessos, combinados, preferências do cliente…" {...bind('notes')} />
        </Field>
      </div>
    </Modal>
  )
}
