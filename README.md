# super-profa

## Como rodar o banco de dados localmente com Docker Compose

Este projeto está configurado para permitir a execução de um banco de dados PostgreSQL local usando Docker Compose.

### Requisitos
- Docker
- Docker Compose

### Passos para rodar localmente

1. **Subir o banco de dados no Docker:**
   ```bash
   docker compose up -d
   ```
   Isso iniciará um container PostgreSQL mapeado para a porta `5434` do host e criará automaticamente a extensão `uuid-ossp` necessária para as migrações do Prisma.

2. **Configurar as variáveis de ambiente:**
   No seu arquivo `.env`, altere as variáveis `DATABASE_URL` e `DIRECT_URL` para apontarem para o banco local na porta `5434`:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5434/super_profa_local?schema=public"
   DIRECT_URL="postgresql://postgres:postgres@localhost:5434/super_profa_local?schema=public"
   ```

3. **Rodar as migrações do Prisma:**
   Execute as migrações para criar as tabelas no seu banco local:
   ```bash
   npx prisma migrate dev
   ```

4. **Para parar o banco de dados:**
   ```bash
   docker compose down
   ```
