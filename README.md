# Vendedora

Loja de cursos curtos e materiais digitais. React, Express, tRPC, Drizzle (MySQL) e Stripe.

A base veio do template web da Manus, que fornece login, armazenamento e variáveis de ambiente (`server/_core`).

## Comandos

- `pnpm dev`: servidor de desenvolvimento, na porta `PORT` (padrão 3000).
- `pnpm build` e `pnpm start`: gera e serve `dist/`.
- `pnpm check` e `pnpm test`: tipos e testes.
- `pnpm db:migrate`: aplica as migrações. `pnpm db:push` gera e aplica uma nova a partir do schema.

## Variáveis

- `DATABASE_URL`
- `STRIPE_SECRET_KEY`: com chave de teste, o botão de compra dos cursos abre um checkout de teste. Com chave de produção, a venda de cursos fica bloqueada e o plano Pro cobra de verdade.
- `STRIPE_WEBHOOK_SECRET`
- `MANUS_*`: fornecidas pela plataforma.

## Webhook da Stripe

Endereço: `/api/stripe/webhook`. Eventos usados:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded` e `checkout.session.async_payment_failed`
- `payment_intent.succeeded` e `payment_intent.payment_failed`
- `customer.subscription.created`, `.updated` e `.deleted` (assinaturas antigas)
- `account.updated`

## Onde fica cada coisa

- `shared/products.ts`: cursos, categorias e preços. Cliente e servidor leem daqui.
- `server/payments/`: `checkout` cria cobranças, `connect` cuida da conta do vendedor, `webhook` confirma pagamentos e `stripe` faz as chamadas à API.
- `client/src/pages/`: uma página por rota.
- `client/src/index.css`, `premium.css` e `access.css`: cores, fonte e estilos.

Mais detalhes em [architecture.md](architecture.md) e [requirements.md](requirements.md).
