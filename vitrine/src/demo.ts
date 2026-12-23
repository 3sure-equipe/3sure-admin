import type { Data } from './data.ts'

const soon = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })
const p = (id: string, name: string, segment: string, text: string, featured = false) => ({ id, name, segment, text, featured, kind: 'demonstracao' as const, image: '', url: 'https://example.com' })

export const demo: Data = {
  contact: { whatsapp: '', instagram: '', email: '3sure.equipe@gmail.com' },
  promotions: [
    {
      id: 'p1', theme: 'ano_novo', title: 'Comece o ano com site novo', highlight: 'Sua oferta aqui', ends_on: soon(12), message: '',
      description: 'Exemplo de promoção. O texto, a oferta e as datas são definidos por vocês no painel.',
    },
  ],
  projects: [
    p('1', 'Cafeteria exemplo', 'Cafeteria', 'Cardápio digital e pedido direto no WhatsApp.', true),
    p('2', 'Floricultura exemplo', 'Floricultura', 'Catálogo de buquês com pedido por mensagem.', true),
    p('3', 'Loja de roupas exemplo', 'Loja de roupas', 'Catálogo com filtro por tamanho e cor.', true),
    p('4', 'Restaurante exemplo', 'Restaurante', 'Cardápio, horários e localização em uma página.'),
    p('5', 'Confeitaria exemplo', 'Confeitaria', 'Vitrine de bolos e encomendas pelo WhatsApp.'),
  ],
}
