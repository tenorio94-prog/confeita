# Confeita

Sistema de gestão de encomendas, agenda de entregas, histórico de clientes e catálogo online com envio para WhatsApp, construído com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** e **Prisma ORM** com arquitetura preparada para SaaS multi-tenant (`tenantId` em todas as entidades e vitrine dinâmica em `/[slug]`).

## Funcionalidades incluídas no MVP

- **Painel da Confeiteira (`/`)**
  - **Agenda & Resumo:** indicadores semanais, sinais pagos vs. saldo restante, calendário interativo de 7 dias com controle de limite diário e filtros rápidos.
  - **Encomendas (Kanban & Lista):** fluxo completo (`Orçamento` → `Confirmado` → `Em Produção` → `Pronto` → `Entregue`), registro de sinal 50% / quitação 100%, criação manual e gerador automático de mensagem para WhatsApp conforme o status.
  - **Clientes & Histórico:** busca por nome/tag, total gasto (LTV), ticket médio, alergias/preferências e histórico clicável de encomendas.
  - **Cardápio & Regras:** edição de preços, pausa de produtos, personalização da cor da vitrine pública (`primaryColor`), slug, limite diário, taxa de entrega e chave Pix.
- **Catálogo Online Público (`/[slug]`, ex.: `/doceria-marina`)**
  - Vitrine editorial com a cor personalizada da confeitaria e fotos dos produtos.
  - Montador de personalização (tamanho com preço dinâmico, massa, recheio, tema/frase/alergias).
  - Sacola com verificação real de lotação da agenda no banco, prévia da mensagem de WhatsApp e registro automático na fila de `Orçamento` do painel.

## Rodando localmente

```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Acesse:
- Painel da Confeiteira: `http://localhost:3000/`
- Catálogo Público (demo): `http://localhost:3000/doceria-marina`

## Evolução para PostgreSQL / Supabase (SaaS)

1. Em `prisma/schema.prisma`, altere `provider = "sqlite"` para `provider = "postgresql"`.
2. Atualize `DATABASE_URL` no `.env` para a connection string do PostgreSQL/Supabase.
3. Rode `npx prisma migrate dev`.
4. Para ativar múltiplas contas de confeiteiras, conecte autenticação (ex.: Supabase Auth ou Auth.js) e troque `getActiveTenant()` em `src/lib/tenant.ts` pela leitura do `tenantId` da sessão.
