import { useEffect, useState } from 'react'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { MiniSite, PromoArt } from './Art.tsx'
import { countdown, quoteLink, safeUrl } from './contact.ts'
import { useData, type Project, type Promo } from './data.ts'

export function QuoteButton({ text = 'Olá! Vi o site da 3Sure e quero um orçamento.', children = 'Pedir orçamento', className = 'btn' }: { text?: string; children?: React.ReactNode; className?: string }) {
  const { data } = useData()
  const href = quoteLink(data.contact, text)
  return (
    <a className={className} href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
      <MessageCircle size={19} aria-hidden="true" /> {children}
    </a>
  )
}

export function ProjectCard({ p }: { p: Project }) {
  const url = safeUrl(p.url)
  const [broken, setBroken] = useState(false)
  const pic = p.image && !broken ? <img src={p.image} alt="" loading="lazy" onError={() => setBroken(true)} /> : <MiniSite segment={p.segment} />
  return (
    <article className="project">
      <div className="shot">
        {pic}
        <span className={`seal ${p.kind}`}>{p.kind === 'cliente' ? 'Cliente' : 'Demonstração'}</span>
      </div>
      <div className="project-text">
        <h3>{p.name}</h3>
        {p.text && <p>{p.text}</p>}
        {url && (
          <a className="more" href={url} target="_blank" rel="noreferrer">
            Ver site <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}

export function PromoCard({ p }: { p: Promo }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])
  const left = countdown(p.ends_on, now)
  if (p.ends_on && !left) return null
  return (
    <section className={`promo ${p.theme}`}>
      <PromoArt theme={p.theme} />
      <div className="promo-text">
        <h2>{p.title}</h2>
        {p.highlight && <strong>{p.highlight}</strong>}
        {p.description && <p>{p.description}</p>}
        <div className="promo-foot">
          <QuoteButton className="btn dark" text={p.message || `Olá! Vi a promoção "${p.title}" no site e quero saber mais.`}>
            Quero aproveitar
          </QuoteButton>
          {left && <span>{left}</span>}
        </div>
      </div>
    </section>
  )
}
