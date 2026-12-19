# Pesquisa técnica para pagamentos da Vendedora

## Fontes consultadas

- Stripe Pix — Checkout: https://docs.stripe.com/payments/pix/accept-a-payment.md?payment-ui=checkout
- Stripe Connect: https://docs.stripe.com/connect
- Stripe Connect marketplace: https://docs.stripe.com/connect/marketplace.md
- Guia Webdev de pagamentos gerenciados: `/home/ubuntu/skills/webdev/references/payments.md`

## Decisões de implementação

A confirmação de uma compra deve vir do webhook Stripe verificado e persistido, nunca da URL de retorno do Checkout. A aplicação precisa registrar pedido, comprador, produto, valor, moeda, status e IDs Stripe necessários para idempotência e suporte, sem armazenar dados de cartão, CVV, validade ou payload bruto.

O Pix será oferecido para pagamentos únicos em BRL via Stripe Checkout, junto com cartão. O estado inicial do pedido será `pending`; o acesso/entrega só será liberado quando o evento confirmado atualizar o pedido para `paid`. Falhas e expirações permanecem estados distintos.

Para a Vendedora realmente cobrar compradores e repassar parte do valor a criadores, a arquitetura correta é Stripe Connect com contas conectadas/onboarding, verificação de identidade, application fee e repasses. O dashboard inicial pode mostrar vendas e status confirmados, mas não deve prometer saque ou split real antes de Connect e onboarding estarem configurados.

A integração Stripe gerenciada do projeto registra atualmente somente os seis eventos documentados pelo Webdev: `payment_intent.succeeded`, `payment_intent.payment_failed`, eventos de assinatura e `checkout.session.completed`. Como Pix exige tratar confirmação/expiração com cuidado, o código deve aceitar eventos inscritos e deixar explícito qualquer cobertura que dependa de novas assinaturas de webhook ou da configuração do Stripe.

## Escopo seguro para a próxima implementação

1. Criar checkout de produto digital em modo `payment`, com `payment_method_types[]=card` e `payment_method_types[]=pix`, moeda BRL e metadados de pedido/produto.
2. Persistir `orders`/`purchases` e os estados `pending`, `paid`, `failed`, `expired` e `refunded`.
3. Criar dashboard autenticado do vendedor com vendas confirmadas, valores brutos, taxa da plataforma demonstrativa e status de pagamento.
4. Usar webhook assinado e idempotente para validar cartão e Pix; nunca liberar arquivo pelo retorno do navegador.
5. Deixar o repasse para criadores como fase seguinte até Stripe Connect e onboarding KYC estarem efetivamente configurados.
