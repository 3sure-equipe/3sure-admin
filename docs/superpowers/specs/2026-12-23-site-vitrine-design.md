# Site vitrine da 3Sure + painel de gestão

**Por quê:** link da bio do Instagram. Transformar a visita em pedido de orçamento (WhatsApp ou e-mail).

**O que é**
- Site público, pensado para celular, com 5 abas: Início, Projetos, Serviços, Como funciona e Contato.
- Página "Vitrine" no painel dos sócios: projetos, promoções e contato. Mesmo login.
- Promoções com tema (Black Friday, Natal, Ano Novo, datas especiais, padrão), destaque, datas de início e fim e contagem regressiva. Entram e saem do ar sozinhas.

**Regras**
- O site só recebe projetos marcados "Mostrar na vitrine" e nunca recebe notas, painéis, repositório ou cliente.
- Todo projeto leva o selo "Cliente" ou "Demonstração".
- Sem preços fixos, depoimentos, números ou prazos inventados.
- Sem WhatsApp cadastrado, os botões de orçamento usam o e-mail.
- Se o banco falhar, o site continua abrindo com serviços e contato (e a última cópia salva).

**Caminhos considerados**
1. *Site separado + gestão no painel atual (escolhido):* um login só, e reaproveita o cadastro da aba Sites.
2. Painel próprio no site: segundo login e cadastro duplicado.
3. Site sem banco, com projetos no código: cada promoção dependeria de programador.

**Como**
- `vitrine/`: Vite + React, segundo projeto na Vercel (Root Directory = `vitrine`), sem expor o painel.
- `supabase/migrations/006_vitrine.sql`: colunas `showcase*` em `sites`, tabela `promotions`, bucket de fotos `vitrine` e a função pública `vitrine_publica()`, única porta de leitura para visitantes.
- Contato em `settings` (`vitrine_whatsapp`, `vitrine_instagram`, `vitrine_email`).
- Datas das promoções seguem o horário de Brasília.

**Testes:** regras de contato e contagem (node --test); SQL num Postgres de teste, conferindo o que o visitante enxerga; telas no navegador em celular e computador.

## Tarefas
- [x] SQL e teste de vazamento
- [x] Painel: página Vitrine
- [x] Site público
- [x] Conferência visual, README
