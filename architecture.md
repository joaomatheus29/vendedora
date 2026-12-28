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

## Direções avaliadas

- Editorial marketplace (0,04): cards como catálogo de revista, alto contraste e navegação por curadoria.
- Digital utility (0,07): interface clara de produto SaaS, foco em busca, filtros e ação rápida.
- Creator studio (0,03): visual escuro e vibrante, inspirado em ferramentas de criadores.

### Escolha: Editorial marketplace

**Movimento:** editorial contemporâneo com acabamento de produto digital premium.

**Princípios:** curadoria antes de volume; hierarquia tipográfica forte; confiança em cada detalhe; descoberta com baixa fricção.

**Cores:** fundo marfim e azul-marinho passam estabilidade; coral vivo é a assinatura de ação e calor humano; amarelo suave marca descoberta sem poluir a interface.

**Layout:** navegação em faixas horizontais e seções assimétricas; o hero usa uma coluna editorial e um painel de estatísticas/benefícios, evitando uma landing page centralizada e genérica.

**Elementos de assinatura:** selo coral com estrela, linhas finas de catálogo e cartões com pequenos marcadores de formato.

**Interação:** filtros, favoritos e botões respondem com feedback imediato; os CTAs levam a caminhos claros para explorar, vender ou entender o estado real da plataforma.

**Animação:** entradas suaves de 200–350ms, hover com deslocamento mínimo e mudança de sombra; sem movimento contínuo que distraia da oferta.

**Tipografia:** Manrope para títulos e texto, com pesos 500–800; labels curtas em caixa alta e tracking discreto.

**Essência:** um lugar confiável para encontrar conhecimento útil e para transformar experiência em produto. Personalidade: direto, acolhedor, criterioso.

**Voz:** headlines objetivas e microcopy que reduz ansiedade. Exemplos: “Aprenda algo que muda sua próxima semana.” e “Publique o que você sabe. A gente ajuda a encontrar quem precisa.”

**Wordmark:** “vendedora” em minúsculas, com o ponto do “i” inexistente substituído por uma pequena estrela coral sobre a marca em aplicações futuras.

**Cor proprietária:** coral “Sinal” `#F06449`.
