import { useState } from 'react'
import { useData } from '../data.ts'
import { ProjectCard, QuoteButton } from '../parts.tsx'

export function Projects() {
  const { data, status } = useData()
  const [seg, setSeg] = useState('')
  const segs = [...new Set(data.projects.map((p) => p.segment).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const list = data.projects.filter((p) => !seg || p.segment === seg)
  return (
    <section className="band page">
      <h1>Projetos</h1>
      <p className="lead">“Cliente” é trabalho entregue. “Demonstração” é um exemplo que criamos para você ver como o seu pode ficar.</p>
      {segs.length > 1 && (
        <div className="filters">
          {['', ...segs].map((s) => (
            <button key={s} aria-pressed={seg === s} onClick={() => setSeg(s)}>
              {s || 'Todos'}
            </button>
          ))}
        </div>
      )}
      {list.length > 0 ? (
        <div className="projects">
          {list.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      ) : status === 'loading' ? (
        <p role="status">Carregando projetos…</p>
      ) : (
        <div className="empty">
          <p>{status === 'error' ? 'Não conseguimos carregar os projetos agora. Chame a gente que enviamos os links.' : 'Estamos preparando esta página. Chame a gente e enviamos exemplos do seu ramo.'}</p>
          <QuoteButton text="Olá! Quero ver exemplos de sites da 3Sure.">Pedir exemplos</QuoteButton>
        </div>
      )}
    </section>
  )
}
