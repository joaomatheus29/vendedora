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
- Navegação responsiva e acessível.
- Rotas públicas declaradas no manifesto.

## Fora do escopo atual

- Cobrança real e split de pagamento.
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
