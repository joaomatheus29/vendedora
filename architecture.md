# Arquitetura e direção visual

## Produto

Vendedora é um marketplace brasileiro de produtos digitais e aulas. Esta primeira entrega é um MVP de descoberta, aquisição e preparação segura de criadores: apresenta a proposta, explora categorias, mostra ofertas de exemplo, abre detalhes transparentes, capta interesse e permite preparar uma conta Stripe Connect em sandbox. O catálogo deixa claro que os produtos, preços, métricas e estatísticas atuais são demonstrações. Pagamento dividido, hospedagem segura de arquivos e repasses reais entram após a validação da demanda.

## Estrutura técnica

- Frontend: React + TypeScript + Wouter + Tailwind CSS.
- Backend preparado: Express + tRPC.
- Persistência: MySQL via Drizzle.
- Estado do catálogo: definido em `shared/products.ts` e lido por cliente e servidor; billing, entitlement e leads usam a base gerenciada.
- Favoritos: estado local por produto em `localStorage`, sem alegar persistência entre contas.
- Rotas: `/`, `/explorar`, `/produto/:slug`, `/vender`, `/premium`, `/painel`, `/financeiro`, `/pagamentos`, `/pagamento`, `/sobre`, `/termos`, `/privacidade`, `/reembolso`, `/ajuda` e fallback `/404`.
- Pagamentos: Checkout Stripe é criado no servidor com `customer_email`, `client_reference_id` e metadados de usuário/produto. O plano Pro e a compra simulada de cursos usam `mode=payment`, BRL, `card` e `pix`. Os metadados também vão no PaymentIntent, porque é ele que confirma o Pix. O acesso Pro conta da data do pagamento, então eventos repetidos não estendem o prazo.
- Persistência de billing: `stripe_customers`, `subscriptions`, `premium_entitlements`, `payments`, `marketplace_orders`, `stripe_connected_accounts` e `processed_stripe_events`; nunca armazena dados de cartão, chave Pix, dados bancários ou payload bruto.
- Persistência de aquisição: `creator_leads` guarda nome, e-mail, categoria, status e timestamps; a mutation pública normaliza dados, aplica honeypot e limite por IP. Quem passa do limite recebe um erro, nunca um falso sucesso.
- Os quatro cursos de exemplo só podem ser comprados com chave de teste da Stripe; com chave de produção o servidor recusa a venda. `marketplace_orders` registra o pedido e só marca `paid` após evento Stripe verificado. O dashboard `/financeiro` agrega pedidos da plataforma para administradores e pedidos próprios para usuários comuns.
- Stripe Connect usa contas Express brasileiras e Account Links de uso único. A Vendedora persiste somente `stripeAccountId`, país, tipo e os estados `detailsSubmitted`, `chargesEnabled`, `payoutsEnabled` e `onboardingStatus`; o onboarding coleta dados sensíveis diretamente na Stripe.
- O status é consultado sob demanda após o retorno do onboarding e pode ser atualizado por `account.updated`. A rota `GET /api/stripe/connect/refresh` autentica o usuário antes de recriar o link expirado ou reutilizado.
- Próxima fase: sellers reais, produtos persistidos, comissão, split de pagamento, payouts/repasses live e reviews; upload privado e área do aluno.

## Direção visual

O catálogo é a página inicial. Cada curso tem uma capa feita só de tipografia, numa cor fixa por categoria, e o resto da interface é branco com texto escuro para as capas aparecerem.

- Fonte: Archivo. As capas usam a versão condensada em peso 800.
- Cor de ação: vermelho `#c2371b`, uma versão mais escura do coral original, com contraste suficiente para texto.
- Cores das capas: definidas como `--color-cover-*` em `client/src/index.css`. Uma categoria nova pede uma cor nova.
- Sem ícones decorativos, etiquetas em caixa alta, sombras ou cartões. Separação por espaço e linha fina.
- Texto direto, dizendo o que funciona hoje. Recurso que ainda não existe aparece como "em desenvolvimento".
