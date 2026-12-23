import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Keyhole, MiniSite } from '../Art.tsx'
import { SERVICES } from '../content.ts'
import { useData } from '../data.ts'
import { ProjectCard, PromoCard, QuoteButton } from '../parts.tsx'

const REEL = ['Cafeteria', 'Floricultura', 'Loja de roupas', 'Confeitaria', 'Restaurante']

export function Home() {
  const { data } = useData()
  const featured = data.projects.filter((p) => p.featured)
  const list = (featured.length ? featured : data.projects).slice(0, 3)
  return (
    <>
      <section className="hero band">
        <div className="hero-text">
          <h1>Seu negócio com um site à altura.</h1>
          <p>Criamos sites, catálogos e plaquinhas NFC para o cliente achar, gostar e chamar você.</p>
          <div className="actions">
            <QuoteButton />
            <Link className="btn line" to="/projetos">
              Ver projetos
            </Link>
          </div>
        </div>
        <Keyhole>
          {[...REEL, ...REEL].map((s, i) => (
            <MiniSite key={i} segment={s} centered />
          ))}
        </Keyhole>
      </section>

      {data.promotions.length > 0 && (
        <div className="band promos">
          {data.promotions.map((p) => (
            <PromoCard key={p.id} p={p} />
          ))}
        </div>
      )}

      {list.length > 0 && (
        <section className="band">
          <div className="head">
            <h2>Projetos em destaque</h2>
            <Link className="more" to="/projetos">
              Ver todos <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="projects">
            {list.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}

      <section className="band raised">
        <h2>O que fazemos</h2>
        <ul className="lines">
          {SERVICES.map((s) => (
            <li key={s.name}>
              <Link to="/servicos">
                <b>{s.name}</b>
                <span>{s.text}</span>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing />
    </>
  )
}

export function Closing() {
  return (
    <section className="band closing">
      <h2>Vamos conversar sobre o seu?</h2>
      <p>Conte o que você precisa. O orçamento é sem compromisso.</p>
      <QuoteButton className="btn dark" />
    </section>
  )
}
