# Vendedora

Loja de cursos curtos e materiais digitais. React, Express, tRPC, Drizzle (MySQL) e Stripe.

Roda em qualquer hospedagem que aceite Docker e MySQL. O login é feito com a conta Google (`server/_core/oauth.ts`).

## Comandos

- `pnpm dev`: servidor de desenvolvimento, na porta `PORT` (padrão 3000).
- `pnpm build` e `pnpm start`: gera e serve `dist/`.
- `pnpm check` e `pnpm test`: tipos e testes.
- `pnpm db:migrate`: aplica as migrações. `pnpm db:push` gera e aplica uma nova a partir do schema.

## Variáveis

O modelo está em `.env.example`.

- `DATABASE_URL`: endereço do MySQL.
- `SESSION_SECRET`: 32 caracteres ou mais. Trocar o valor desconecta todo mundo.
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`: credenciais OAuth do tipo "Aplicativo da Web".
- `ADMIN_EMAIL` (opcional): quem entra com este e-mail do Google vira administrador e vê os pedidos de todos.
- `STRIPE_SECRET_KEY`: com chave de teste, o botão de compra dos cursos abre um checkout de teste. Com chave de produção, a venda de cursos fica bloqueada e o plano Pro cobra de verdade.
- `STRIPE_WEBHOOK_SECRET`

## Login com Google

No Google Cloud, cadastre um URI de redirecionamento para cada endereço do site:

- `https://SEU-DOMINIO/api/auth/google/callback`
- `http://localhost:3000/api/auth/google/callback`, para desenvolvimento

## Publicar na Railway

A Railway usa o `Dockerfile`, que aplica as migrações antes de iniciar o site. Crie um serviço MySQL no mesmo projeto e aponte `DATABASE_URL` para ele com `${{MySQL.MYSQL_URL}}`.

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
