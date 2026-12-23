import { useEffect, useState } from 'react'
import { ImagePlus, Megaphone, Plus, Star, Store, Trash2 } from 'lucide-react'
import { PageHead } from '../components/Layout'
import { Empty, Field, Modal, useForm, useRun } from '../components/ui'
import { insert, remove, update, useTable } from '../lib/db'
import { today } from '../lib/format'
import { SEGMENTS } from '../lib/options'
import { uploadShowcasePhoto } from '../lib/photo'
import { useSettings } from '../lib/settings'
import type { Promotion, PromoTheme, ShowcaseKind, Site } from '../lib/types'

const KIND: Record<ShowcaseKind, string> = { cliente: 'Cliente', demonstracao: 'Demonstração' }

/** Modelos prontos: escolher um tema preenche os campos ainda vazios */
const THEMES: { id: PromoTheme; label: string; title: string; message: string }[] = [
  { id: 'padrao', label: 'Padrão 3Sure', title: '', message: '' },
  { id: 'black_friday', label: 'Black Friday', title: 'Black Friday 3Sure', message: 'Olá! Vi a promoção de Black Friday no site e quero saber mais.' },
  { id: 'natal', label: 'Natal', title: 'Natal 3Sure', message: 'Olá! Vi a promoção de Natal no site e quero saber mais.' },
  { id: 'ano_novo', label: 'Começo do ano', title: 'Comece o ano com site novo', message: 'Olá! Vi a promoção de começo de ano no site e quero saber mais.' },
  { id: 'especial', label: 'Data especial', title: '', message: '' },
]

const br = (d: string) => d.split('-').reverse().join('/')
function promoStatus(p: Promotion) {
  const t = today()
  if (!p.active) return { label: 'Desligada', cls: '' }
  if (p.ends_on && p.ends_on < t) return { label: 'Encerrada', cls: '' }
  if (p.starts_on && p.starts_on > t) return { label: `Entra em ${br(p.starts_on)}`, cls: 'info' }
  return { label: 'No ar', cls: 'ok' }
}

export function Vitrine() {
  const [tab, setTab] = useState<'projetos' | 'promocoes' | 'contato'>('projetos')
  const sites = useTable('sites')
  const promos = useTable('promotions')
  const run = useRun()
  const [site, setSite] = useState<Site | 'new' | null>(null)
  const [promo, setPromo] = useState<Promotion | 'new' | null>(null)

  const shown = sites.rows.filter((s) => s.showcase).length
  const live = promos.rows.filter((p) => promoStatus(p).label === 'No ar').length
  const list = [...sites.rows].sort(
    (a, b) => Number(!!b.showcase) - Number(!!a.showcase) || Number(!!b.showcase_featured) - Number(!!a.showcase_featured) || (a.showcase_order ?? 0) - (b.showcase_order ?? 0) || a.name.localeCompare(b.name),
  )

  return (
    <>
      <PageHead
        title="Vitrine"
        sub="Tudo que aparece no site da 3Sure para os clientes."
        actions={
          tab === 'projetos' ? (
            <button className="btn primary" onClick={() => setSite('new')}>
              <Plus size={17} /> Novo projeto
            </button>
          ) : tab === 'promocoes' ? (
            <button className="btn primary" onClick={() => setPromo('new')}>
              <Plus size={17} /> Nova promoção
            </button>
          ) : undefined
        }
      />
      {promos.error && (
        <div className="alert bad" style={{ marginBottom: 16 }}>
          A vitrine ainda não foi ligada no banco. Rode o arquivo <b>supabase/migrations/006_vitrine.sql</b> no SQL Editor do Supabase e recarregue a página.
        </div>
      )}
      <div className="toolbar">
        <div className="seg">
          <button className={tab === 'projetos' ? 'on' : ''} onClick={() => setTab('projetos')}>
            Projetos ({shown} na vitrine)
          </button>
          <button className={tab === 'promocoes' ? 'on' : ''} onClick={() => setTab('promocoes')}>
            Promoções ({live} no ar)
          </button>
          <button className={tab === 'contato' ? 'on' : ''} onClick={() => setTab('contato')}>
            Contato
          </button>
        </div>
      </div>

      {tab === 'projetos' &&
        (sites.loaded && list.length === 0 ? (
          <div className="card">
            <Empty icon={<Store size={34} />} title="Nenhum projeto ainda" text="Cadastre o primeiro projeto para aparecer no site." />
          </div>
        ) : (
          <div className="grid three">
            {list.map((s) => (
              <div key={s.id} className="card site-card">
                <button className="showcase-photo" onClick={() => setSite(s)} aria-label={`Editar ${s.name}`}>
                  {s.showcase_image ? (
                    <img src={s.showcase_image} alt="" />
                  ) : (
                    <span>
                      <ImagePlus size={22} /> Adicionar foto
                    </span>
                  )}
                </button>
                <div className="row wrap" style={{ marginTop: 12 }}>
                  <span className={`badge ${s.showcase_kind === 'cliente' ? 'gold' : ''}`}>{KIND[s.showcase_kind ?? 'demonstracao']}</span>
                  {s.showcase_featured && (
                    <span className="badge gold">
                      <Star size={12} /> Destaque
                    </span>
                  )}
                </div>
                <h3 className="site-name clickable" onClick={() => setSite(s)}>
                  {s.name}
                </h3>
                <p className="small text-2" style={{ margin: '-4px 0 12px' }}>
                  {s.showcase_text || 'Sem descrição.'}
                </p>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={!!s.showcase}
                    onChange={(e) => {
                      const on = e.target.checked
                      run(() => update('sites', s.id, { showcase: on }), on ? 'Aparece no site' : 'Retirado do site')
                    }}
                  />
                  Mostrar na vitrine
                </label>
              </div>
            ))}
          </div>
        ))}

      {tab === 'promocoes' &&
        (promos.loaded && !promos.error && promos.rows.length === 0 ? (
          <div className="card">
            <Empty icon={<Megaphone size={34} />} title="Nenhuma promoção" text="Crie agora e programe as datas: ela entra e sai do site sozinha." />
          </div>
        ) : (
          <div className="grid three">
            {promos.rows.map((p) => {
              const st = promoStatus(p)
              return (
                <div key={p.id} className="card">
                  <div className="row wrap">
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                    <span className="badge">{THEMES.find((t) => t.id === p.theme)?.label}</span>
                  </div>
                  <h3 className="site-name clickable" onClick={() => setPromo(p)}>
                    {p.title}
                  </h3>
                  {p.highlight && <div className="gold-text" style={{ fontSize: 22, fontWeight: 800 }}>{p.highlight}</div>}
                  <p className="small text-2">{p.description}</p>
                  <div className="small muted">
                    {p.starts_on ? `De ${br(p.starts_on)}` : 'Já começa valendo'} {p.ends_on ? `até ${br(p.ends_on)}` : '· sem data para acabar'}
                  </div>
                  <div className="row" style={{ marginTop: 12 }}>
                    <button className="btn sm" onClick={() => setPromo(p)}>
                      Editar
                    </button>
                    <button className="btn sm ghost" onClick={() => run(() => update('promotions', p.id, { active: !p.active }), p.active ? 'Promoção desligada' : 'Promoção ligada')}>
                      {p.active ? 'Desligar' : 'Ligar'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ))}

      {tab === 'contato' && <Contact />}
      {site && <ProjectForm site={site === 'new' ? null : site} onClose={() => setSite(null)} />}
      {promo && <PromoForm promo={promo === 'new' ? null : promo} onClose={() => setPromo(null)} />}
    </>
  )
}

function ProjectForm({ site, onClose }: { site: Site | null; onClose: () => void }) {
  const run = useRun()
  const [sending, setSending] = useState(false)
  const { v, set, bind } = useForm({
    name: site?.name ?? '',
    segment: site?.segment ?? '',
    site_url: site?.site_url ?? '',
    showcase: site ? !!site.showcase : true,
    showcase_kind: site?.showcase_kind ?? ('demonstracao' as ShowcaseKind),
    showcase_text: site?.showcase_text ?? '',
    showcase_image: site?.showcase_image ?? '',
    showcase_featured: !!site?.showcase_featured,
    showcase_order: site?.showcase_order ?? 0,
  })
  const save = async () => {
    const url = v.site_url.trim()
    const payload = { ...v, name: v.name.trim(), site_url: url && !/^https?:\/\//i.test(url) ? `https://${url}` : url }
    const status = v.showcase_kind === 'cliente' ? ('no_ar' as const) : ('prototipo' as const)
    if (await run(() => (site ? update('sites', site.id, payload) : insert('sites', { ...payload, status })), 'Projeto salvo')) onClose()
  }
  const photo = async (f?: File) => {
    if (!f) return
    setSending(true)
    await run(async () => set('showcase_image')(await uploadShowcasePhoto(f)), 'Foto pronta. Clique em Salvar.')
    setSending(false)
  }
  return (
    <Modal
      title={site ? site.name : 'Novo projeto'}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save} disabled={!v.name.trim() || sending}>
            {sending ? 'Enviando foto…' : 'Salvar'}
          </button>
        </>
      }
    >
      <div className="form">
        <Field label="Nome da empresa *">
          <input {...bind('name')} />
        </Field>
        <Field label="Ramo">
          <select {...bind('segment')}>
            <option value="">—</option>
            {SEGMENTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Link do site (botão “Ver site”)" full>
          <input type="url" inputMode="url" placeholder="https://" {...bind('site_url')} />
        </Field>
        <Field label="Foto do site (de preferência deitada; aparece o topo da imagem)" full>
          <input type="file" accept="image/*" disabled={sending} onChange={(e) => photo(e.target.files?.[0])} />
        </Field>
        {v.showcase_image && (
          <div className="full">
            <div className="showcase-photo">
              <img src={v.showcase_image} alt="Prévia da foto" />
            </div>
            <button className="btn sm ghost" style={{ marginTop: 8 }} onClick={() => set('showcase_image')('')}>
              <Trash2 size={14} /> Tirar foto
            </button>
          </div>
        )}
        <Field label="Descrição curta (até 160 letras)" full>
          <textarea maxLength={160} placeholder="Ex.: Cardápio digital com pedidos direto no WhatsApp." {...bind('showcase_text')} />
        </Field>
        <Field label="Selo no site">
          <select {...bind('showcase_kind')}>
            <option value="demonstracao">Demonstração (site exemplo)</option>
            <option value="cliente">Cliente (trabalho entregue)</option>
          </select>
        </Field>
        <Field label="Posição (menor aparece antes)">
          <input type="number" {...bind('showcase_order', 'number')} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={v.showcase} onChange={(e) => set('showcase')(e.target.checked)} />
          Mostrar na vitrine
        </label>
        <label className="check">
          <input type="checkbox" checked={v.showcase_featured} onChange={(e) => set('showcase_featured')(e.target.checked)} />
          Destaque na página inicial
        </label>
      </div>
    </Modal>
  )
}

function PromoForm({ promo, onClose }: { promo: Promotion | null; onClose: () => void }) {
  const run = useRun()
  const { v, set, setV, bind } = useForm({
    title: promo?.title ?? '',
    highlight: promo?.highlight ?? '',
    description: promo?.description ?? '',
    theme: promo?.theme ?? ('padrao' as PromoTheme),
    starts_on: promo?.starts_on ?? null,
    ends_on: promo?.ends_on ?? null,
    active: promo?.active ?? true,
    message: promo?.message ?? '',
  })
  const badDates = !!v.starts_on && !!v.ends_on && v.ends_on < v.starts_on
  const pick = (id: PromoTheme) => {
    const next = THEMES.find((t) => t.id === id)!
    const prev = THEMES.find((t) => t.id === v.theme)!
    setV((s) => ({
      ...s,
      theme: id,
      title: !s.title || s.title === prev.title ? next.title : s.title,
      message: !s.message || s.message === prev.message ? next.message : s.message,
    }))
  }
  const save = async () => {
    if (await run(() => (promo ? update('promotions', promo.id, v) : insert('promotions', v)), 'Promoção salva')) onClose()
  }
  return (
    <Modal
      title={promo ? promo.title : 'Nova promoção'}
      onClose={onClose}
      wide
      footer={
        <>
          {promo && (
            <button
              className="btn danger"
              style={{ marginRight: 'auto' }}
              onClick={async () => {
                if (confirm(`Excluir a promoção "${promo.title}"?`) && (await run(() => remove('promotions', promo.id), 'Promoção excluída'))) onClose()
              }}
            >
              <Trash2 size={16} /> Excluir
            </button>
          )}
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" onClick={save} disabled={!v.title.trim() || badDates}>
            Salvar
          </button>
        </>
      }
    >
      <div className="form">
        <div className="full chips">
          {THEMES.map((t) => (
            <button key={t.id} type="button" className={`chip${v.theme === t.id ? ' on' : ''}`} onClick={() => pick(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <Field label="Título *">
          <input maxLength={60} {...bind('title')} />
        </Field>
        <Field label="Destaque (a oferta, em letras grandes)">
          <input maxLength={28} placeholder="Ex.: 30% OFF ou 2 plaquinhas grátis" {...bind('highlight')} />
        </Field>
        <Field label="Descrição e condições" full>
          <textarea maxLength={240} placeholder="O que está incluído e para quem vale." {...bind('description')} />
        </Field>
        <Field label="Começa em (vazio = já)">
          <input type="date" value={v.starts_on ?? ''} onChange={(e) => set('starts_on')(e.target.value || null)} />
        </Field>
        <Field label="Termina em (mostra contagem regressiva)">
          <input type="date" value={v.ends_on ?? ''} onChange={(e) => set('ends_on')(e.target.value || null)} />
        </Field>
        {badDates && <div className="alert bad full">A data final está antes da inicial.</div>}
        <Field label="Mensagem que o cliente envia no WhatsApp" full>
          <textarea placeholder="Vazio = uma mensagem padrão com o nome da promoção" {...bind('message')} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={v.active} onChange={(e) => set('active')(e.target.checked)} />
          Promoção ligada
        </label>
      </div>
    </Modal>
  )
}

function Contact() {
  const { getText, setText, loaded } = useSettings()
  const run = useRun()
  const [v, setV] = useState<{ whatsapp: string; instagram: string; email: string } | null>(null)
  useEffect(() => {
    if (loaded && !v) setV({ whatsapp: getText('vitrine_whatsapp'), instagram: getText('vitrine_instagram'), email: getText('vitrine_email') || '3sure.equipe@gmail.com' })
  }, [loaded, v, getText])
  if (!v) return null
  const digits = v.whatsapp.replace(/\D/g, '')
  const badPhone = digits !== '' && !/^(55)?\d{10,11}$/.test(digits)
  const save = () =>
    run(async () => {
      await setText('vitrine_whatsapp', digits)
      await setText('vitrine_instagram', v.instagram.trim())
      await setText('vitrine_email', v.email.trim())
    }, 'Contato salvo')
  return (
    <div className="card" style={{ maxWidth: 620 }}>
      <div className="form">
        <Field label="WhatsApp com DDD" full>
          <input inputMode="tel" placeholder="51 99999-9999" value={v.whatsapp} onChange={(e) => setV({ ...v, whatsapp: e.target.value })} />
        </Field>
        {badPhone && <div className="alert bad full">Confira o número: DDD + telefone, 10 ou 11 dígitos.</div>}
        {!digits && <div className="alert info full">Sem o WhatsApp, os botões de orçamento do site abrem o e-mail.</div>}
        <Field label="Instagram">
          <input placeholder="@suaconta" value={v.instagram} onChange={(e) => setV({ ...v, instagram: e.target.value })} />
        </Field>
        <Field label="E-mail">
          <input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
        </Field>
        <div className="full">
          <button className="btn primary" onClick={save} disabled={badPhone}>
            Salvar contato
          </button>
        </div>
      </div>
    </div>
  )
}
