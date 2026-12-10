# Project memory

## Product intent & audience

- Aplicativo web com backend (banco de dados + funções de servidor implantadas); usuário final não especificado ainda.
- Funções de servidor incluem: criação de usuário, geocodificação reversa e atualização de usuário — sugere app com perfis de usuário e dados de localização/geolocalização.

## Brand personality & voice

- Ainda sem evidências de brand definido.

## Visual design & UX direction

- Nada inferido além da stack Vite (build tool para frontend).

## Decisions, constraints & rationale

- Stack: Vite para o frontend; funções de servidor com banco de dados, já implantadas e ativas.
- Estrutura de projeto: os arquivos do app devem ficar na **raiz do projeto** — o projeto foi importado com caminhos aninhados (Desktop/Programas/OneDrive/...) que impediam o Vite de encontrar o `index.html`; arquivos foram movidos para a raiz e pastas extras removidas.
- Dependências foram reinstaladas após a reestruturação; o app compila sem erros.
- Ao importar projetos do computador do usuário, evitar caminhos aninhados e arquivos irrelevantes do sistema operacional.

## Open questions & assumptions

- Suposição: a pré-visualização carrega corretamente após a correção (usuário ainda não confirmou; recarregar a página se aparecer em branco).
- Detalhes do produto (finalidade exata, público, identidade visual) ainda desconhecidos.
- Papel da geocodificação reversa no app ainda não esclarecido.