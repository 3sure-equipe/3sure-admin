# 3Sure · Painel dos Sócios

Painel administrativo interno da **3Sure — Tecnologia e Inovação**, feito para os 3 sócios
(Guilherme, Eduardo e João Pedro). Identidade visual preta e dourada, baseada no logo oficial.

## O que tem

| Aba | Para quê |
|---|---|
| **Painel** | Resumo do dia: sua agenda, lembretes automáticos, receita recorrente x meta, vendas NFC, resultado do mês, ideias em destaque, investimentos e atividade da equipe |
| **Clientes** | Cadastro de clientes (ativos, pausados, encerrados), serviços, mensalidade, dia de cobrança, WhatsApp/Instagram em 1 clique |
| **Sites** | Cada projeto com os 3 links separados: site do cliente, painel do cliente (dono do estabelecimento) e painel administrativo. Status (protótipo → no ar), copiar/abrir link, ver só um tipo de link
| **Vitrine** | O que aparece no site público: projetos, promoções (Black Friday, Natal, começo do ano…) e contato |
| **Vendas NFC** | Registro de cada venda de plaquinha: modelo, quantidade, preço, custo, lucro, quem vendeu, pago/pendente, gráfico dos últimos 6 meses |
| **Prospecção** | Funil de leads (arrastar entre etapas). Ao fechar, vira cliente com um clique |
| **Agenda** | Tarefas com responsável, data, hora e prioridade. Lista (atrasadas/hoje/amanhã…) e calendário mensal (inclui dias de cobrança e lembretes de ideias) |
| **Ideias** | Mural de ideias com votos dos sócios, fixar no topo, data para lembrar e "virar tarefa" |
| **Financeiro** | Previsto para entrar x a pagar no mês (mensalidades dos clientes entram sozinhas), contas recorrentes, investimentos futuros com quanto guardar por mês, "quanto precisamos ter em conta" e projeção de caixa |

Extras: busca global (**Ctrl + K**), atualização em tempo real entre os 3, backup em JSON (ícone de download no menu), funciona no celular.

## Site vitrine (público)

O site da bio do Instagram fica na pasta `vitrine/`. Tudo que aparece nele é gerenciado na aba **Vitrine** do painel:
projetos (foto, descrição, selo Cliente/Demonstração), promoções com data para entrar e sair, e contato.

Para ligar:

1. No Supabase, **SQL Editor**: cole e rode `supabase/migrations/006_vitrine.sql`.
2. Na Vercel, **Add New → Project**, importe este mesmo repositório e, em **Root Directory**, escolha `vitrine`.
   Use as mesmas variáveis do painel: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. No painel, **Vitrine → Contato**: preencha WhatsApp e Instagram. Depois marque os projetos que podem aparecer.

Textos de serviços, etapas e dúvidas: `vitrine/src/content.ts`. Rodar local: `cd vitrine && npm install && npm run dev`
(sem Supabase, mostra projetos de exemplo que nunca entram no site publicado).

## Rodar localmente

```bash
npm install
npm run dev
```

Sem configurar o Supabase, o painel abre em **modo demonstração** (dados de exemplo salvos só no navegador).

## Colocar no ar (Supabase + Vercel)

1. Crie um projeto no [Supabase](https://supabase.com) e rode `supabase/migrations/001_init.sql` e depois `002_sites.sql` no **SQL Editor**.
   Isso cria as tabelas, libera acesso **somente** aos 3 e-mails dos sócios e bloqueia cadastro de qualquer outro e-mail.
2. Em **Authentication → URL Configuration**, coloque a URL do site (ex.: `https://3sure-admin.vercel.app`) em *Site URL* e *Redirect URLs*.
3. Na Vercel, importe este repositório e configure as variáveis:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Cada sócio entra no site → **Primeiro acesso** → cria a senha → confirma pelo e-mail.

## Personalizar

- **Cores da marca:** `src/styles/theme.css`
- **Sócios (nomes/e-mails):** `src/config/partners.ts` **e** a função `is_partner()` no SQL
- **Listas (serviços, modelos de NFC, categorias):** `src/lib/options.ts`
- **Logo:** `public/logo-full-t.png`, `public/logo-icon.png`

## E-mail diário de lembretes (automático)

Todo dia às **7h (Brasília)** cada sócio recebe um e-mail com:

- demandas da Agenda **atrasadas, de hoje e de amanhã** (as dele e as de "Todos");
- **ideias com lembrete** para o dia (campo "Lembrar em" no mural);
- **ideias para pôr em prática**: aprovadas ou fixadas no mural (até 6, as mais votadas primeiro).

Quem dispara é o próprio Supabase (pg_cron), junto com o resumo no celular, chamando `/api/notificacoes`.
**Não precisa configurar nada na Vercel.** A senha do Gmail fica guardada só no banco.

Para ligar:

1. No Gmail `3sure.equipe@gmail.com`, ative a verificação em duas etapas e crie uma **senha de app**
   (myaccount.google.com/apppasswords): são 16 letras.
2. No Supabase → **SQL Editor**, cole `supabase/migrations/005_email_diario.sql`, troque
   `COLE_A_SENHA_DE_APP_DO_GMAIL` pela senha de app e rode. (Pode rodar de novo para trocar a senha.)
3. No painel, clique no **sininho** → **Enviar e-mail de teste para mim**.

Código: `api/notificacoes.ts` (envio) e `api/_lib/lembretes.ts` (quem recebe o quê e o visual do e-mail).

