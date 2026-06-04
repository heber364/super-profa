-- Active a extensão para geração de UUIDs no banco principal se ela não estiver ativa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Conecta ao template1 e ativa para que novos bancos (como o shadow db do Prisma) herdem a extensão
\c template1
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
