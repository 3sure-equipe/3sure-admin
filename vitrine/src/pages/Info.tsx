import { Check } from 'lucide-react'
import { NfcArt } from '../Art.tsx'
import { FAQ, SERVICES, STEPS } from '../content.ts'
import { QuoteButton } from '../parts.tsx'
import { Closing } from './Home.tsx'

export function Services() {
  return (
    <>
      <section className="band page">
        <h1>Serviços</h1>
        <p className="lead">Escolha um ou combine. Montamos a proposta com o que faz sentido para você.</p>
        <div className="services">
          {SERVICES.map((s) => (
            <article key={s.name} className={s.name === 'Plaquinhas NFC' ? 'wide' : ''}>
              <div>
                <h2>{s.name}</h2>
                <p>{s.text}</p>
                <ul>
                  {s.items.map((i) => (
                    <li key={i}>
                      <Check size={17} aria-hidden="true" /> {i}
                    </li>
                  ))}
                </ul>
                <QuoteButton className="more" text={`Olá! Quero um orçamento de: ${s.name}.`}>
                  Pedir orçamento
                </QuoteButton>
              </div>
              {s.name === 'Plaquinhas NFC' && <NfcArt />}
            </article>
          ))}
        </div>
      </section>
      <Closing />
    </>
  )
}

export function How() {
  return (
    <>
      <section className="band page">
        <h1>Como funciona</h1>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.name}>
              <h2>{s.name}</h2>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="band raised">
        <h2>Dúvidas frequentes</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Closing />
    </>
  )
}
