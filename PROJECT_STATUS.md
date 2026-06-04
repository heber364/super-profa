# 📊 Status do Projeto - Super Profa

Este documento serve como mapa e referência da arquitetura atual, stack tecnológico, e status de desenvolvimento da aplicação. Ele deve ser consultado e atualizado sempre que houver mudanças estruturais ou novas features.

---

## 🛠️ Stack Tecnológico

- **Framework Principal:** [Next.js 15.3+ (App Router)](https://nextjs.org/)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS v4, shadcn/ui (Radix UI)
- **Banco de Dados:** PostgreSQL (Rodando via Docker Local na porta `5434`)
- **ORM:** [Prisma](https://www.prisma.io/) (`@prisma/client` v7.8)
- **Autenticação:** [NextAuth.js v5 (Auth.js)](https://authjs.dev/) com o `PrismaAdapter`
- **Criptografia de Senha:** `argon2`
- **Geração de Arquivos:** `jspdf` e `html2canvas` (Para PDF), `docx` (Para Word)
- **Formulários e Validação:** `react-hook-form` + `zod`
- **Ícones:** `lucide-react`

---

## 🏗️ Arquitetura e Estrutura

- **`src/app/`**: Diretório das rotas do Next.js (Server Components por padrão).
  - `/auth/`: Telas de login (`/login`) e registro (`/sign-up`).
  - `/dashboard/`: Rotas protegidas (Requerem autenticação).
- **`src/actions/`**: [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations) usadas para mutações e buscas de dados do banco. Todo o acesso ao banco ocorre via essas actions (ex: `auth.ts`, `provas.ts`, `questoes.ts`, `profile.ts`).
- **`src/components/`**: Componentes reutilizáveis (UI) e componentes complexos específicos (como `export-buttons.tsx`).
- **`src/lib/`**: Funções utilitárias, tipagens (`types.ts`) e instâncias singleton (ex: `prisma.ts`).
- **`prisma/schema.prisma`**: O schema oficial do banco de dados (Tabelas: `User`, `Profile`, `Question`, `Exam`, `ExamQuestion`, e tabelas do NextAuth).
- **`/public/logos/`**: Diretório onde são salvos fisicamente os arquivos de upload (ex: logo da escola).

---

## 🚀 Status das Funcionalidades

### 🔐 Autenticação (NextAuth v5 + Prisma)
- [x] Login com Email e Senha (Credenciais).
- [x] Cadastro de Usuário (Criptografia `argon2`).
- [x] Proteção de rotas pelo `middleware.ts`.
- [x] Sessão centralizada via pacote `@auth/core` sem dependências externas (como Supabase).

### 🧑‍🏫 Perfil do Professor (`/dashboard/perfil`)
- [x] Edição de dados (Nome da escola, turmas, disciplinas favoritas).
- [x] Upload da Logo da Escola (Usando `FormData` em Server Action e salvando na pasta `/public/logos/`).
- [x] Limite do Body do Next.js ajustado para `5mb` para permitir uploads sem erro `413`.

### 📚 Banco de Questões (`/dashboard/questoes`)
- [x] Listagem de Questões vinculadas ao usuário logado.
- [x] Criação de diferentes tipos de questões (Múltipla escolha, Verdadeiro/Falso, etc).
- [x] Filtro de Disciplina e Série integrado com o Perfil do Professor.
- [x] Edição de questões.
- [x] Exclusão de questões.

### 📝 Gerador de Provas (`/dashboard/provas`)
- [x] Criação de Prova a partir de banco de questões (Relacionamento N:N via `ExamQuestion`).
- [x] Reordenação visual via Drag-and-Drop (dnd-kit) das questões da prova.
- [x] Date Picker interativo (shadcn/ui + date-fns) para a data da prova.
- [x] Filtros automáticos por Tipo, Disciplina e Série no banco de questões durante a criação.
- [x] Inserção de descrição e instruções globais da prova.
- [x] Edição de prova existente com Drag-and-Drop.
- [x] Visualização prévia da prova renderizada.
- [x] Exportação para **PDF** (Mantendo logo da escola).
- [x] Exportação para **Word (DOCX)**.

---

## 💡 Histórico Recente de Refatoração

- **Migração do Supabase para Postgres Local:** Todo o ecosistema que dependia das APIs do Supabase (`@supabase/ssr`, tabelas remotas, Supabase Auth) foi totalmente substituído.
- O banco agora roda num `docker-compose.yml` e o `schema.prisma` cuida das migrações.
- O Upload de Imagens do Supabase Storage foi reescrito para o disco local.

## 📝 Regras Básicas para Modificações Futuras

1. **Acesso a Banco de Dados**: Sempre usar o `prisma` de `src/lib/prisma.ts`.
2. **Consultas a Banco a partir do Frontend**: Toda requisição ao banco feita pelo lado do Client **deve** usar **Server Actions** localizadas na pasta `src/actions/`. Não faça conexões diretas ou imports de Server Actions que contenham retornos não serializáveis (`Decimal`, `Date` aninhados precisam de conversão antes de descer pro client).
3. **Autenticação no Backend**: Em qualquer nova rota da API ou Server Action, chamar `const session = await auth()` para validar e pegar o id do usuário. Sempre aplicar `user_id: session.user.id` no Prisma para garantir segurança multitenant.
4. **Variáveis de Ambiente**: Se adicionar algo, documentar no `.env.example`.
