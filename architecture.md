# Arquitetura e direção visual

## Produto

Vendedora é um marketplace brasileiro de produtos digitais e aulas. Esta primeira entrega é um MVP de descoberta e aquisição: apresenta a proposta, explora categorias, mostra ofertas de exemplo e capta interesse de compradores e vendedores. Pagamento dividido, hospedagem segura de arquivos e repasses entram após a validação da demanda.

## Estrutura técnica

- Frontend: React + TypeScript + Wouter + Tailwind CSS.
- Backend preparado: Express + tRPC.
- Persistência preparada: MySQL via Drizzle.
- Estado do catálogo: dados de demonstração no frontend; billing e entitlement usam a base gerenciada para preservar o estado real da conta.
- Rotas: `/`, `/explorar`, `/vender`, `/premium`, `/painel`, `/pagamentos`, `/pagamento`, `/sobre` e fallback `/404`.
- Pagamentos: Checkout Stripe é criado no servidor com `customer_email`, `client_reference_id` e metadados de usuário/plano. O webhook `/api/stripe/webhook` recebe corpo bruto, valida assinatura e processa eventos de forma idempotente.
- Persistência de billing: `stripe_customers`, `subscriptions`, `premium_entitlements`, `payments` e `processed_stripe_events`; nunca armazena dados de cartão ou payload bruto.
- Próxima fase: sellers, products, orders, payouts e reviews; upload privado e split de pagamento.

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

**Interação:** filtros e botões respondem com feedback imediato; os CTAs levam a caminhos claros para explorar ou vender.

**Animação:** entradas suaves de 200–350ms, hover com deslocamento mínimo e mudança de sombra; sem movimento contínuo que distraia da oferta.

**Tipografia:** Manrope para títulos e texto, com pesos 500–800; labels curtas em caixa alta e tracking discreto.

**Essência:** um lugar confiável para encontrar conhecimento útil e para transformar experiência em produto. Personalidade: direto, acolhedor, criterioso.

**Voz:** headlines objetivas e microcopy que reduz ansiedade. Exemplos: “Aprenda algo que muda sua próxima semana.” e “Publique o que você sabe. A gente ajuda a encontrar quem precisa.”

**Wordmark:** “vendedora” em minúsculas, com o ponto do “i” inexistente substituído por uma pequena estrela coral sobre a marca em aplicações futuras.

**Cor proprietária:** coral “Sinal” `#F06449`.
