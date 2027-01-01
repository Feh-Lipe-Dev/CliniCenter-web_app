# CliniCenter — Plano de desenvolvimento do front-end

## Objetivo

Construir uma aplicação web responsiva para gestão de clínica, conectada à API
CliniCenter. O contrato da API é a fonte de verdade para operações, campos e
permissões. O guia visual está em
[`../mockup/clinicenter-mockup.md`](../mockup/clinicenter-mockup.md).

## Stack acordada

- React, TypeScript estrito e Vite
- React Router e TanStack Query
- Axios, React Hook Form e Zod
- Tailwind CSS
- Vitest, React Testing Library e Playwright
- ESLint e Prettier

## Requisitos funcionais (RF)

### RF1 — Autenticação, perfil e navegação

**Status: em desenvolvimento na `feat/autenticacao-e-perfis`.**

- Login via `POST /auth/login`; obter o perfil via `GET /users/me`.
- Cadastro público de atendente via `POST /auth/register`; não permitir escolher
  ou enviar papel.
- Manter a sessão JWT durante a sessão do navegador, exibir o perfil e permitir
  sair.
- Proteger rotas autenticadas e exibir navegação conforme o papel. Relatórios
  são exclusivos de ADMIN.
- Tratar validação, falhas de rede, credenciais inválidas, conflito e rate limit.
- As rotas das próximas áreas podem aparecer como placeholders explícitos, sem
  simular dados ou operações.

### RF2 — Cadastros clínicos

**Status: implementado na `feat/cadastros-clinicos`; aguardando revisão.**

- Pacientes: listar, buscar por nome, paginar, consultar, cadastrar e editar;
  excluir somente para ADMIN.
- No formulário de pacientes, exibir a máscara de CPF `XXX.XXX.XXX-XX` durante a
  digitação e enviar os 11 dígitos à API.
- Médicos: listar e filtrar por nome/especialidade; ADMIN pode cadastrar, editar
  e excluir.
- Especialidades: listar e paginar; ADMIN pode cadastrar, editar e excluir. O
  OpenAPI publicado atualmente não oferece filtro por nome para esta lista.
- Respeitar os campos, limites, conflitos e formatos definidos na API.

### RF3 — Consultas e relatórios

**Status: implementado e validado na `feat/consultas-e-relatorios`.**

- Consultas: listar e paginar com filtros por período, status, médico e paciente;
  agendar, atender e cancelar conforme as regras da API.
- Relatórios ADMIN: consultas por status, consultas por médico, médicos por
  especialidade e pacientes com consultas agendadas.
- Não criar edição geral, motivo de cancelamento, métricas agregadas ou filtros
  inexistentes no contrato.

### RF4 — Dashboard

**Status: implementado na `develop`.**

- Exibir saudação, atalhos conforme permissões e acesso rápido ao agendamento.
- Apresentar até cinco próximas consultas agendadas usando `GET /consultas`;
  manter estados de carregamento, vazio e erro, sem métricas inventadas.
- Manter a navegação utilizável em telas pequenas por meio de uma barra
  horizontal rolável.

## Requisitos não funcionais (RNF)

- Interface em `pt-BR`, responsiva em desktop, tablet e celular.
- Atender WCAG AA: foco visível, uso por teclado, labels persistentes e contraste
  adequado; não comunicar estado somente por cor.
- Manter TypeScript estrito e tipos/payloads alinhados ao OpenAPI atual.
- Exibir estados de carregamento, vazio, sucesso e erro; tratar especialmente
  `400`, `401`, `403`, `404`, `409`, `429` e falhas `5xx`.
- Não incluir credenciais no repositório, nem dados pessoais reais em exemplos ou
  logs. O token de sessão fica em `sessionStorage` e é removido no logout ou
  quando a API rejeitar a sessão.
- Usar paginação do servidor, respeitando o limite máximo documentado de 100.
- Validar mudanças com `npm run typecheck`, `npm run lint`, `npm run test`,
  `npm run test:e2e` e `npm run build`.

## Branches e objetivos

`main` guarda a versão estável; `develop` integra o trabalho em andamento.
Cada branch `feat/...` nasce de `develop` e volta por pull request. As branches
devem ter um objetivo coeso; não criar branches para tarefas isoladas pequenas.

1. **`feat/autenticacao-e-perfis`** — RF1: acesso, cadastro, perfil, sessão,
   navegação autenticada e restrição de navegação ADMIN/ATENDENTE.
2. **`feat/cadastros-clinicos`** — RF2: pacientes, médicos e especialidades;
   telas, operações, busca, paginação e permissões.
3. **`feat/consultas-e-relatorios`** — RF3: agenda, ações de consulta e
   relatórios administrativos.

RF1 é pré-requisito para as demais. RF2 deve preceder o fluxo visual de
agendamento, pois este depende da seleção de pacientes e médicos. No encerramento
de uma entrega validada, integrar `develop` em `main`.

## Critérios de aceite por entrega

- Payloads, endpoints e permissões correspondem à API atual.
- Fluxo principal e estados de erro/vazio foram verificados.
- Testes relevantes, typecheck, lint e build passam.
- Layout e interação funcionam por teclado e em tamanhos móveis.
- Nenhum segredo, token ou dado pessoal real foi adicionado ao Git.
