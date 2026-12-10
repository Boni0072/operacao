# Project memory

## Product intent & audience

- Aplicativo web com backend Supabase (banco de dados + funções de servidor implantadas); usuário final não especificado ainda.
- Funções de servidor incluem criação de usuário, geocodificação reversa e atualização de usuário — sugere perfis de usuário e uso de localização.
- O app usa uma tabela `categories` e tem nome padrão **"FieldControl"**, com possibilidade de personalização de marca (nome e logo) salva em storage.

## Brand personality & voice

- Sem identidade de marca definida pelo usuário; o app exibe nome/logo padrão até personalização via arquivo de configuração no storage.

## Visual design & UX direction

- Nada inferido além da stack Vite (build tool para frontend).

## Decisions, constraints & rationale

- Stack: Vite no frontend; backend Supabase com banco de dados e funções de servidor.
- O projeto correto do Supabase é `gswbhrysmeroxodxbjwp`; um projeto antigo (`vyimljibpdgztcxodetx`) sem as tabelas causou erros 404 — o código foi corrigido para apontar ao projeto atual.
- Erros 404 na tabela `categories` vieram de uma aba do navegador com versão antiga do app; recarregar a pré-visualização resolve.
- Ajuste feito: o app só tenta baixar o arquivo de configurações de marca do storage se ele existir, evitando erro 404 inofensivo quando não há personalização salva.
- Estrutura de projeto: arquivos do app na **raiz do projeto** (importação anterior com caminhos aninhados quebrava o Vite); dependências reinstaladas e app compila sem erros.
- Ao importar projetos do computador do usuário, evitar caminhos aninhados e arquivos irrelevantes do sistema operacional.

## Open questions & assumptions

- Suposição: recarregar a pré-visualização elimina os erros de console (usuário ainda não confirmou).
- Detalhes do produto (finalidade exata, público, identidade visual) ainda desconhecidos.
- Papel da geocodificação reversa e das categorias no app ainda não esclarecido.