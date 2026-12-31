# CliniCenter — Front-end

Aplicação web do CliniCenter, sistema de gestão de clínica médica. A interface
segue o guia em [`assets/mockup/clinicenter-mockup.md`](assets/mockup/clinicenter-mockup.md)
e usa a API documentada em [`assets/documents/SRC_CODE_REFERENCE.md`](assets/documents/SRC_CODE_REFERENCE.md).
Este scaffold contém somente a infraestrutura inicial; telas e fluxos funcionais
serão desenvolvidos em branches de feature.

## Tecnologias

- React, TypeScript e Vite
- React Router e TanStack Query
- Axios, React Hook Form e Zod
- Tailwind CSS
- Vitest, React Testing Library e Playwright
- ESLint e Prettier

## Requisitos

- Node.js 22.12 ou superior
- npm

## Desenvolvimento

```bash
npm install
Copy-Item .env.example .env
npm run dev
```

O Vite disponibiliza a aplicação em `http://localhost:5173`. Ajuste
`VITE_API_BASE_URL` no `.env` para apontar ao ambiente desejado da API.
O arquivo `.env` não deve ser versionado.

## Verificações

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Os testes de interface usam Vitest e React Testing Library. Para os testes
end-to-end, instale o navegador do Playwright uma vez com
`npx playwright install chromium` e execute `npm run test:e2e`.

## Gitflow

- `main`: versão estável.
- `develop`: integração do trabalho em andamento.
- `feature/<nome>`: novas funcionalidades, criada a partir de `develop` e
  integrada de volta por pull request.
- `bugfix/<nome>`: correções comuns, também criada a partir de `develop`.
- `release/<versao>`: preparação de uma entrega; integrar em `main` e sincronizar
  as correções de volta em `develop`.
- `hotfix/<nome>`: correção urgente criada a partir de `main`; integrar em
  `main` e em `develop`.

## API

- Repositório do back-end: <https://github.com/Feh-Lipe-Dev/CliniCenter-api>
- Documentação: <https://clinicenter-api.onrender.com/api-docs/>
- Health check: <https://clinicenter-api.onrender.com/health>

Os campos, permissões e fluxos funcionais devem seguir o contrato OpenAPI atual.
Não incluir credenciais, tokens ou dados reais de pacientes no front-end ou nos
arquivos versionados.
