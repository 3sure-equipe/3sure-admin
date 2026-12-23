import { useState } from 'react'
import { AtSign, Mail, MessageCircle } from 'lucide-react'
import { igLink, igName, quoteLink, quoteMessage, waNumber } from '../contact.ts'
import { NEEDS } from '../content.ts'
import { useData } from '../data.ts'

const phone = (n: string) => n.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3')

export function ContactPage() {
  const { contact } = useData().data
  const [q, setQ] = useState({ name: '', business: '', needs: [] as string[], note: '' })
  const wa = waNumber(contact.whatsapp)
  const msg = quoteMessage(q)
  const toggle = (n: string) => setQ((s) => ({ ...s, needs: s.needs.includes(n) ? s.needs.filter((x) => x !== n) : [...s.needs, n] }))
  return (
    <section className="band page">
      <h1>Peça seu orçamento</h1>
      <p className="lead">Preencha o que souber. {wa ? 'O WhatsApp' : 'Seu e-mail'} abre com a mensagem pronta, é só enviar.</p>
      <div className="contact">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            window.location.href = quoteLink(contact, msg)
          }}
        >
          <label htmlFor="nome">Seu nome</label>
          <input id="nome" autoComplete="name" value={q.name} onChange={(e) => setQ({ ...q, name: e.target.value })} />
          <label htmlFor="negocio">Seu negócio</label>
          <input id="negocio" autoComplete="organization" placeholder="Ex.: cafeteria no centro" value={q.business} onChange={(e) => setQ({ ...q, business: e.target.value })} />
          <fieldset>
            <legend>Do que você precisa?</legend>
            <div className="filters">
              {NEEDS.map((n) => (
                <button key={n} type="button" aria-pressed={q.needs.includes(n)} onClick={() => toggle(n)}>
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor="obs">Conte mais (opcional)</label>
          <textarea id="obs" rows={3} maxLength={600} value={q.note} onChange={(e) => setQ({ ...q, note: e.target.value })} />
          <button className="btn" type="submit">
            {wa ? <MessageCircle size={19} aria-hidden="true" /> : <Mail size={19} aria-hidden="true" />} {wa ? 'Enviar pelo WhatsApp' : 'Enviar por e-mail'}
          </button>
        </form>
        <div className="channels">
          <h2>Ou fale direto</h2>
          {wa && (
            <a href={quoteLink(contact, 'Olá! Vim pelo site da 3Sure.')} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" />
              <span>
                <b>WhatsApp</b>
                {phone(wa)}
              </span>
            </a>
          )}
          <a href={`mailto:${contact.email}`}>
            <Mail aria-hidden="true" />
            <span>
              <b>E-mail</b>
              {contact.email}
            </span>
          </a>
          {igLink(contact.instagram) && (
            <a href={igLink(contact.instagram)} target="_blank" rel="noreferrer">
              <AtSign aria-hidden="true" />
              <span>
                <b>Instagram</b>@{igName(contact.instagram)}
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
