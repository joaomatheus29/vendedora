# Requisitos do MVP Vendedora

## Objetivo

Validar se compradores querem descobrir produtos digitais e se criadores querem vender aulas e materiais em uma plataforma curada, sem confundir demonstrações com ofertas já disponíveis.

## Público

- Compradores brasileiros procurando cursos, aulas, templates e materiais aplicáveis.
- Criadores, professores e especialistas interessados em publicar produtos digitais.

## Entrega atual

- Home com proposta clara e CTAs para explorar e vender.
- Explorar com categorias, busca local e cards de produtos de demonstração.
- Cada card abre uma página estável `/produto/:slug` com título, criador, formato, descrição, conteúdo incluído e CTA honesto.
- Os quatro itens atuais são cursos demonstrativos curtos, cada um com uma prévia de aula em vídeo e controles responsivos; o vídeo é apenas mídia de demonstração e não representa entrega privada.
- Catálogo, métricas, avaliações e preços demonstrativos são identificados como amostra; não há prova social inventada apresentada como real.
- Favoritos funcionam no navegador e permanecem salvos em `localStorage` por produto.
- Seção de confiança e explicação do modelo com links funcionais.
- Página de captação para vendedores interessados, com lead persistido em `creator_leads`, validação, honeypot e limite simples contra abuso.
- Página Premium com comparação entre plano Essencial e Vendedora Pro.
- Plano anual mostra o equivalente mensal e o total de R$ 358,80 cobrados uma vez por ano.
- Painel demonstrativo do criador com métricas, produtos e próximos passos, claramente identificado como demonstração.
- Faixa Premium removida da home para manter a descoberta inicial limpa.
- Painel Premium protegido: visitantes precisam autenticar-se antes de visualizar dados do criador.
- Assinatura Vendedora Pro com checkout Stripe em modo de teste, cobrança mensal ou anual e cupons promocionais.
- Acesso ao painel condicionado ao entitlement Premium persistido após webhook Stripe verificado.
- Retorno de checkout separado em confirmação pendente e cancelamento, sem liberar acesso pela URL.
- Histórico autenticado de pagamentos com data, valor e status.
- Checkout sandbox de compra única em BRL para os produtos demonstrativos, com cartão e Pix habilitados pela Stripe.
- Pedidos de marketplace persistidos separadamente da assinatura Pro, com método, valor, produto e status `pending`, `paid` ou `failed`.
- Retorno do checkout de produto mostrando confirmação pendente; nenhum pedido é considerado pago pela URL do navegador.
- Dashboard financeiro sandbox em `/financeiro`, com totais, pedidos recentes e identificação do método Pix/cartão; administradores visualizam os pedidos da plataforma e demais usuários visualizam seus próprios testes.
- Webhook Stripe assinado e idempotente atualizando pedidos por `checkout.session.completed`, `payment_intent.succeeded` e `payment_intent.payment_failed`.
- Onboarding Stripe Connect Express em sandbox iniciado somente por usuário autenticado, com conta brasileira criada/reutilizada, Account Link de uso único e refresh autenticado.
- Painel financeiro com status persistido de `details_submitted`, `charges_enabled` e `payouts_enabled`, sincronizável por consulta Stripe e evento `account.updated`.
- A Vendedora não armazena chave Pix, dados bancários ou URLs de Account Link; no sandbox não há dinheiro real, e payouts/repasses reais continuam desabilitados.
- Páginas públicas de termos, privacidade, reembolso e ajuda, com copy alinhada ao estado real do MVP.
- Navegação responsiva e acessível.
- Rotas públicas declaradas no manifesto.

## Fora do escopo atual

- Entrega privada de arquivos e área do aluno para os produtos do sandbox.
- Split de pagamento, comissão, repasses/payouts financeiros reais e cobrança em produção/live.
- Login e recuperação de conta específicos da plataforma.
- Upload e entrega privada de arquivos.
- Área do aluno, avaliações, antifraude e moderação automatizada.
- Marketplace aberto para qualquer categoria física.

## Critérios de aceitação

- Um visitante entende em poucos segundos que a Vendedora conecta criadores e compradores.
- Um comprador consegue explorar categorias e filtrar a vitrine localmente.
- Um comprador consegue abrir detalhes de qualquer produto demonstrativo e entende que a compra ainda não está ativa.
- Um comprador consegue assistir à prévia em vídeo de cada curso demonstrativo em desktop e mobile.
- Favoritar um produto altera o estado visual e sobrevive a um refresh no mesmo navegador.
- Um criador encontra um caminho claro para demonstrar interesse e o cadastro só confirma sucesso quando a gravação é aceita pelo servidor.
- Os links de navegação e rodapé não usam destinos vazios ou âncoras quebradas em páginas internas.
- A experiência funciona em mobile e desktop.
- A aplicação compila sem erros TypeScript.
- As rotas públicas declaradas retornam conteúdo; `/404` permanece reservado para não encontrado.
- As rotas `/premium` e `/painel` apresentam a proposta de assinatura e o painel do criador.
- O checkout é criado no servidor e inclui a identidade do usuário, e o endpoint `/api/stripe/webhook` verifica a assinatura usando o corpo bruto.
- Eventos Stripe redeliveridos não duplicam pagamentos ou concessões de acesso.
- A rota `/pagamentos` mostra o histórico apenas para usuários autenticados.
- O checkout sandbox usa apenas dados de teste da Stripe; não há promessa de entrega ou movimentação de dinheiro real.
- O onboarding Connect aceita somente a conta do usuário autenticado, trata Account Links como URLs de uso único e não considera o retorno do navegador como conclusão.
- Falhas da Stripe retornam mensagens genéricas ao cliente, sem expor segredos ou payloads brutos.
