# Requisitos do MVP Vendedora

## Objetivo

Validar se compradores querem descobrir produtos digitais e se criadores querem vender aulas e materiais em uma plataforma curada.

## Público

- Compradores brasileiros procurando cursos, aulas, templates e materiais aplicáveis.
- Criadores, professores e especialistas interessados em publicar produtos digitais.

## Entrega atual

- Home com proposta clara e CTAs para explorar e vender.
- Explorar com categorias, busca local e cards de produtos de demonstração.
- Seção de confiança e explicação do modelo.
- Página de captação para vendedores interessados.
- Página Premium com comparação entre plano Essencial e Vendedora Pro.
- Painel demonstrativo do criador com métricas, produtos e próximos passos.
- Faixa Premium removida da home para manter a descoberta inicial limpa.
- Painel Premium protegido: visitantes precisam autenticar-se antes de visualizar dados do criador.
- Assinatura Vendedora Pro com checkout Stripe em modo de teste, cobrança mensal ou anual e cupons promocionais.
- Acesso ao painel condicionado ao entitlement Premium persistido após webhook Stripe verificado.
- Retorno de checkout separado em confirmação pendente e cancelamento, sem liberar acesso pela URL.
- Histórico autenticado de pagamentos com data, valor e status.
- Navegação responsiva e acessível.
- Rotas públicas declaradas no manifesto.

## Fora do escopo atual

- Split de pagamento, repasses financeiros e cobrança em produção/live.
- Login e recuperação de conta específicos da plataforma.
- Upload e entrega privada de arquivos.
- Repasse financeiro, antifraude e moderação automatizada.
- Marketplace aberto para qualquer categoria física.

## Critérios de aceitação

- Um visitante entende em poucos segundos que a Vendedora conecta criadores e compradores.
- Um comprador consegue explorar categorias e filtrar a vitrine localmente.
- Um criador encontra um caminho claro para demonstrar interesse em vender.
- A experiência funciona em mobile e desktop.
- A aplicação compila sem erros TypeScript.
- As rotas `/`, `/explorar`, `/vender` e `/sobre` retornam conteúdo; `/404` permanece reservado para não encontrado.
- As rotas `/premium` e `/painel` apresentam a proposta de assinatura e o painel do criador.
- O checkout é criado no servidor e inclui a identidade do usuário, e o endpoint `/api/stripe/webhook` verifica a assinatura usando o corpo bruto.
- Eventos Stripe redeliveridos não duplicam pagamentos ou concessões de acesso.
- A rota `/pagamentos` mostra o histórico apenas para usuários autenticados.
