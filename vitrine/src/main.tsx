import '@fontsource/michroma/latin.css'
import '@fontsource-variable/manrope/wght.css'
import './style.css'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, MemoryRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Home as HomeIcon, Images, LayoutGrid, ListChecks, Send } from 'lucide-react'
import { BASE, cached, DataCtx, load, useData, type Data } from './data.ts'
import { igLink, igName } from './contact.ts'
import { QuoteButton } from './parts.tsx'
import { Home } from './pages/Home.tsx'
import { Projects } from './pages/Projects.tsx'
import { How, Services } from './pages/Info.tsx'
import { ContactPage } from './pages/Contact.tsx'

const TABS = [
  { to: '/', label: 'Início', icon: HomeIcon, title: '3Sure | Sites, catálogos e plaquinhas NFC' },
  { to: '/projetos', label: 'Projetos', icon: Images, title: 'Projetos | 3Sure' },
  { to: '/servicos', label: 'Serviços', icon: LayoutGrid, title: 'Serviços | 3Sure' },
  { to: '/como-funciona', label: 'Etapas', icon: ListChecks, title: 'Como funciona | 3Sure' },
  { to: '/contato', label: 'Contato', icon: Send, title: 'Contato | 3Sure' },
]

function Shell() {
  const { pathname } = useLocation()
  const { contact } = useData().data
  // No topo do Início já existe o botão de orçamento
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 480)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = (TABS.find((t) => t.to === pathname) ?? TABS[0]).title
  }, [pathname])
  return (
    <>
      <header className="top">
        <Link to="/" aria-label="3Sure, início">
          <img src="/icone.webp" alt="" width="54" height="31" />
          <span>3SURE</span>
        </Link>
        <nav aria-label="Páginas">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end>
              <t.icon size={21} aria-hidden="true" />
              {t.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/projetos" element={<Projects />} />
          <Route path="/servicos" element={<Services />} />
          <Route path="/como-funciona" element={<How />} />
          <Route path="/contato" element={<ContactPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <footer className="band">
        <img src="/logo.webp" alt="3Sure, Tecnologia e Inovação" width="220" height="123" loading="lazy" />
        <p>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          {igLink(contact.instagram) && (
            <a href={igLink(contact.instagram)} target="_blank" rel="noreferrer">
              @{igName(contact.instagram)}
            </a>
          )}
        </p>
      </footer>
      {pathname !== '/contato' && scrolled && <QuoteButton className="fab">Orçamento</QuoteButton>}
    </>
  )
}

function App() {
  const [data, setData] = useState<Data>(() => cached() ?? BASE)
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading')
  useEffect(() => {
    load().then(
      (d) => {
        setData(d)
        setStatus('ok')
      },
      (e) => {
        console.error(e)
        setStatus('error')
      },
    )
  }, [])
  // A prévia em arquivo único não tem endereço próprio
  const Router = import.meta.env.VITE_DEMO === '1' ? MemoryRouter : BrowserRouter
  return (
    <DataCtx value={{ data, status }}>
      <Router>
        <Shell />
      </Router>
    </DataCtx>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
