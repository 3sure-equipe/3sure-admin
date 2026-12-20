import { useMemo, useState } from 'react'
import { CheckCircle2, Clock, Nfc, Plus, Trash2, TrendingUp, Coins, Package } from 'lucide-react'
import { PageHead } from '../components/Layout'
import { Avatar, Empty, Field, Kpi, Modal, PartnerSelect, useForm, useRun } from '../components/ui'
import { BarChart } from '../components/BarChart'
import { insert, remove, update, useTable } from '../lib/db'
import { addMonths, brl, brlShort, fmtDate, monthKey, monthLabel, MONTHS, today } from '../lib/format'
import { NFC_MODELS, PAYMENT_METHODS, nfcModelLabel } from '../lib/options'
import type { NfcSale } from '../lib/types'
import { useAuth } from '../lib/auth'

const total = (s: NfcSale) => Number(s.quantity) * Number(s.unit_price)
const profit = (s: NfcSale) => Number(s.quantity) * (Number(s.unit_price) - Number(s.unit_cost))

export function VendasNfc() {
  const { rows, loaded } = useTable('nfc_sales')
  const run = useRun()
  const [month, setMonth] = useState(monthKey())
  const [editing, setEditing] = useState<NfcSale | 'new' | null>(null)

  const inMonth = rows.filter((s) => monthKey(s.date) === month).sort((a, b) => b.date.localeCompare(a.date))
  const sum = (list: NfcSale[], f: (s: NfcSale) => number) => list.reduce((a, s) => a + f(s), 0)
  const prev = rows.filter((s) => monthKey(s.date) === addMonths(month, -1))

  const chart = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const k = addMonths(month, i - 5)
        const l = rows.filter((s) => monthKey(s.date) === k)
        return { label: MONTHS[Number(k.slice(5)) - 1], values: { fat: sum(l, total) } }
      }),
    [rows, month],
  )

  const byModel = useMemo(() => {
    const m = new Map<string, number>()
    rows.forEach((s) => m.set(s.model, (m.get(s.model) ?? 0) + Number(s.quantity)))
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [rows])
  const maxModel = Math.max(1, ...byModel.map((x) => x[1]))

  const fat = sum(inMonth, total)
  const fatPrev = sum(prev, total)
  const pend = rows.filter((s) => s.payment_status === 'pendente')

  return (
    <>
      <PageHead
        title="Vendas de plaquinhas NFC"
        sub="Registre cada venda e acompanhe faturamento, lucro e o que falta receber."
        actions={
          <>
            <div className="seg">
              <button onClick={() => setMonth(addMonths(month, -1))}>‹</button>
              <button className="on" onClick={() => setMonth(monthKey())}>
                {monthLabel(month)}
              </button>
              <button onClick={() => setMonth(addMonths(month, 1))}>›</button>
            </div>
            <button className="btn primary" onClick={() => setEditing('new')}>
              <Plus size={17} /> Registrar venda
            </button>
          </>
        }
      />

      <div className="grid kpis" style={{ marginBottom: 20 }}>
        <Kpi icon={<Package size={16} />} label="Plaquinhas vendidas" value={sum(inMonth, (s) => Number(s.quantity))} sub={`${inMonth.length} ${inMonth.length === 1 ? 'venda' : 'vendas'} no mês`} />
        <Kpi
          icon={<Coins size={16} />}
          label="Faturamento do mês"
          value={brl(fat)}
          highlight
          sub={
            fatPrev > 0 ? (
              <span className={fat >= fatPrev ? 'delta-up' : 'delta-down'}>
                {fat >= fatPrev ? '▲' : '▼'} {Math.abs(Math.round(((fat - fatPrev) / fatPrev) * 100))}% vs. mês anterior
              </span>
            ) : (
              'sem vendas no mês anterior'
            )
          }
        />
        <Kpi icon={<TrendingUp size={16} />} label="Lucro estimado" value={brl(sum(inMonth, profit))} sub={fat ? `margem de ${Math.round((sum(inMonth, profit) / fat) * 100)}%` : 'preço − custo'} />
        <Kpi icon={<Clock size={16} />} label="A receber (todas)" value={brl(sum(pend, total))} sub={`${pend.length} ${pend.length === 1 ? 'venda pendente' : 'vendas pendentes'}`} />
      </div>

      <div className="grid two" style={{ marginBottom: 20 }}>
        <div className="card">
          <h3>Faturamento — últimos 6 meses</h3>
          <BarChart data={chart} series={[{ key: 'fat', label: 'Faturamento', color: 'var(--series-1)' }]} format={brl} />
        </div>
        <div className="card">
          <h3>Modelos mais vendidos</h3>
          {byModel.length === 0 && <div className="muted small">Sem vendas ainda.</div>}
          <div className="stack" style={{ gap: 12 }}>
            {byModel.slice(0, 6).map(([m, q]) => (
              <div key={m}>
                <div className="row small" style={{ marginBottom: 5 }}>
                  <b>{nfcModelLabel(m)}</b>
                  <span className="spacer" />
                  <span className="text-2">{q} un.</span>
                </div>
                <div className="progress">
                  <i style={{ width: `${(q / maxModel) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {loaded && inMonth.length === 0 ? (
        <div className="card">
          <Empty
            icon={<Nfc size={34} />}
            title={`Nenhuma venda em ${monthLabel(month)}`}
            action={
              <button className="btn primary" onClick={() => setEditing('new')}>
                <Plus size={16} /> Registrar venda
              </button>
            }
          />
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Cliente</th>
                <th>Modelo</th>
                <th className="num">Qtd</th>
                <th className="num">Valor un.</th>
                <th className="num">Total</th>
                <th className="num">Lucro</th>
                <th>Vendedor</th>
                <th>Pagamento</th>
              </tr>
            </thead>
            <tbody>
              {inMonth.map((s) => (
                <tr key={s.id} className="clickable" onClick={() => setEditing(s)}>
                  <td className="small">{fmtDate(s.date)}</td>
                  <td>
                    <b>{s.customer_name}</b>
                  </td>
                  <td>{nfcModelLabel(s.model)}</td>
                  <td className="num">{s.quantity}</td>
                  <td className="num">{brl(s.unit_price)}</td>
                  <td className="num">
                    <b>{brl(total(s))}</b>
                  </td>
                  <td className="num">{brl(profit(s))}</td>
                  <td>
                    <Avatar id={s.seller} sm />
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button
                      className={`badge ${s.payment_status === 'pago' ? 'ok' : 'warn'}`}
                      style={{ cursor: 'pointer' }}
                      title="Clique para alternar"
                      onClick={() =>
                        run(() => update('nfc_sales', s.id, { payment_status: s.payment_status === 'pago' ? 'pendente' : 'pago' }, 'atualizou pagamento de'))
                      }
                    >
                      {s.payment_status === 'pago' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                      {s.payment_status === 'pago' ? 'Pago' : 'Pendente'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>Total do mês</td>
                <td className="num">{sum(inMonth, (s) => Number(s.quantity))}</td>
                <td />
                <td className="num">{brl(fat)}</td>
                <td className="num">{brl(sum(inMonth, profit))}</td>
                <td colSpan={2} className="small muted">
                  {brlShort(fat)} faturado
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {editing && <SaleForm sale={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  )
}

function SaleForm({ sale, onClose }: { sale: NfcSale | null; onClose: () => void }) {
  const run = useRun()
  const { partner } = useAuth()
  const clients = useTable('clients').rows
  const { v, set, bind, setV } = useForm<Partial<NfcSale>>(
    sale ?? {
      client_id: null,
      customer_name: '',
      date: today(),
      quantity: 1,
      model: 'google',
      unit_price: 0,
      unit_cost: 0,
      payment_status: 'pago',
      payment_method: 'Pix',
      seller: partner?.id ?? null,
      notes: '',
    },
  )
  const t = (Number(v.quantity) || 0) * (Number(v.unit_price) || 0)
  const p = (Number(v.quantity) || 0) * ((Number(v.unit_price) || 0) - (Number(v.unit_cost) || 0))

  const save = async () => {
    if (!v.customer_name?.trim()) return
    const payload = { ...v, quantity: Number(v.quantity) || 1, unit_price: Number(v.unit_price) || 0, unit_cost: Number(v.unit_cost) || 0 }
    if (await run(() => (sale ? update('nfc_sales', sale.id, payload) : insert('nfc_sales', payload)), sale ? 'Venda atualizada' : 'Venda registrada')) onClose()
  }

  return (
    <Modal
      title={sale ? 'Editar venda' : 'Registrar venda de NFC'}
      onClose={onClose}
      footer={
        <>
          {sale && (
            <button
              className="btn danger"
              style={{ marginRight: 'auto' }}
              onClick={async () => {
                if (confirm('Excluir esta venda?') && (await run(() => remove('nfc_sales', sale.id), 'Venda excluída'))) onClose()
              }}
            >
              <Trash2 size={16} /> Excluir
            </button>
          )}
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save} disabled={!v.customer_name?.trim()}>
            Salvar
          </button>
        </>
      }
    >
      <div className="form">
        <Field label="Cliente cadastrado">
          <select
            value={v.client_id ?? ''}
            onChange={(e) => {
              const c = clients.find((x) => x.id === e.target.value)
              setV((s) => ({ ...s, client_id: c?.id ?? null, customer_name: c?.name ?? s.customer_name }))
            }}
          >
            <option value="">— Venda avulsa —</option>
            {clients
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Nome do comprador *">
          <input {...bind('customer_name')} />
        </Field>
        <Field label="Data">
          <input type="date" {...bind('date')} />
        </Field>
        <Field label="Modelo da plaquinha">
          <select {...bind('model')}>
            {NFC_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Quantidade">
          <input type="number" min={1} {...bind('quantity', 'number')} />
        </Field>
        <Field label="Preço de venda por unidade (R$)">
          <input type="number" min={0} step="0.01" {...bind('unit_price', 'number')} />
        </Field>
        <Field label="Custo por unidade (R$)">
          <input type="number" min={0} step="0.01" {...bind('unit_cost', 'number')} />
        </Field>
        <Field label="Vendido por">
          <PartnerSelect value={v.seller ?? null} onChange={set('seller')} />
        </Field>
        <Field label="Pagamento">
          <select {...bind('payment_status')}>
            <option value="pago">Pago</option>
            <option value="pendente">Pendente</option>
          </select>
        </Field>
        <Field label="Forma de pagamento">
          <select {...bind('payment_method')}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Observações" full>
          <textarea placeholder="Link programado na placa, cor, entrega…" {...bind('notes')} />
        </Field>
        <div className="full card gold" style={{ padding: 14 }}>
          <div className="row">
            <span className="text-2">Total da venda</span>
            <span className="spacer" />
            <b style={{ fontSize: 18 }}>{brl(t)}</b>
          </div>
          <div className="row small">
            <span className="muted">Lucro estimado</span>
            <span className="spacer" />
            <span className={p >= 0 ? 'delta-up' : 'delta-down'}>{brl(p)}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
