-- ═══════════════════════════════════════════════════════════════════════════
-- TCHO — Schema Supabase (PostgreSQL)
-- Tecnologia Comunitária para Habilidades e Oportunidade
-- ═══════════════════════════════════════════════════════════════════════════
-- Identificadores em PascalCase + aspas duplas para compatibilizar com o
-- mapeamento padrão do EF Core / Npgsql, que preserva o nome das entidades.
-- Execute este script no SQL Editor do Supabase.
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Núcleo: Usuários e Autenticação (RF1, RF3) ────────────────────────────
CREATE TABLE IF NOT EXISTS "Users" (
    "Id"                        SERIAL PRIMARY KEY,
    "Nome"                      TEXT        NOT NULL,
    "Sobrenome"                 TEXT        NOT NULL,
    "Email"                     TEXT        NOT NULL,
    "Telefone"                  TEXT        NOT NULL,
    "CPF"                       TEXT        NOT NULL,
    "PasswordHash"              TEXT        NOT NULL,
    "PasswordPlain"             TEXT        NOT NULL DEFAULT '',
    "Role"                      TEXT        NOT NULL DEFAULT 'Voluntario'
        CHECK ("Role" IN ('Admin','Voluntario','Ong','Empresa')),
    "Status"                    TEXT        NOT NULL DEFAULT 'Ativo'
        CHECK ("Status" IN ('Ativo','Inativo')),
    "PasswordResetToken"        TEXT,
    "PasswordResetTokenExpiry"  TIMESTAMPTZ,
    "CreatedAt"                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Users_Email" ON "Users" ("Email");
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Users_CPF"   ON "Users" ("CPF");

-- ─── Perfil do Voluntário (RF3) ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Voluntarios" (
    "Id"               SERIAL PRIMARY KEY,
    "Nome"             TEXT NOT NULL,
    "CPF"              TEXT NOT NULL,
    "Email"            TEXT NOT NULL,
    "Telefone"         TEXT NOT NULL,
    "DataNascimento"   DATE NOT NULL,
    "Habilidades"      TEXT NOT NULL DEFAULT '',
    "Disponibilidade"  TEXT NOT NULL DEFAULT '',
    "Cidade"           TEXT NOT NULL,
    "Estado"           TEXT NOT NULL,
    "CriadoEm"         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Voluntarios_CPF" ON "Voluntarios" ("CPF");

-- ─── ONGs (RF3) ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Ongs" (
    "Id"            SERIAL PRIMARY KEY,
    "RazaoSocial"   TEXT NOT NULL,
    "NomeFantasia"  TEXT NOT NULL,
    "CNPJ"          TEXT NOT NULL,
    "Email"         TEXT NOT NULL,
    "Telefone"      TEXT NOT NULL,
    "AreaAtuacao"   TEXT NOT NULL,
    "Descricao"     TEXT NOT NULL,
    "Site"          TEXT,
    "Cidade"        TEXT NOT NULL,
    "Estado"        TEXT NOT NULL,
    "CEP"           TEXT NOT NULL,
    "CriadoEm"      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Ongs_CNPJ" ON "Ongs" ("CNPJ");

-- ─── Empresas Patrocinadoras (RF3, RF6, RF8) ───────────────────────────────
CREATE TABLE IF NOT EXISTS "Empresas" (
    "Id"            SERIAL PRIMARY KEY,
    "RazaoSocial"   TEXT NOT NULL,
    "NomeFantasia"  TEXT NOT NULL,
    "CNPJ"          TEXT NOT NULL,
    "Email"         TEXT NOT NULL,
    "Telefone"      TEXT NOT NULL,
    "Segmento"      TEXT NOT NULL DEFAULT '',
    "Cidade"        TEXT NOT NULL,
    "Estado"        TEXT NOT NULL,
    "CEP"           TEXT NOT NULL,
    "CriadoEm"      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Empresas_CNPJ" ON "Empresas" ("CNPJ");

-- ─── Ações Sociais (RF2, RF4) ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "AcoesSociais" (
    "Id"          SERIAL PRIMARY KEY,
    "OngId"       INT REFERENCES "Ongs"("Id") ON DELETE SET NULL,
    "Titulo"      TEXT NOT NULL,
    "Descricao"   TEXT NOT NULL,
    "Local"       TEXT NOT NULL,
    "Vagas"       INT  NOT NULL DEFAULT 0,
    "DataInicio"  TIMESTAMPTZ NOT NULL,
    "DataFim"     TIMESTAMPTZ NOT NULL,
    "Status"      TEXT NOT NULL DEFAULT 'em-breve'
        CHECK ("Status" IN ('em-breve','em-andamento','concluido')),
    "CriadoEm"    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "IX_AcoesSociais_OngId"  ON "AcoesSociais" ("OngId");
CREATE INDEX IF NOT EXISTS "IX_AcoesSociais_Status" ON "AcoesSociais" ("Status");

-- ═══════════════════════════════════════════════════════════════════════════
-- Próximos Sprints (estrutura preparada — entidades ainda não no backend)
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Inscrições em Ações Sociais (RF5) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Inscricoes" (
    "Id"             SERIAL PRIMARY KEY,
    "AcaoSocialId"   INT NOT NULL REFERENCES "AcoesSociais"("Id") ON DELETE CASCADE,
    "VoluntarioId"   INT NOT NULL REFERENCES "Voluntarios"("Id")  ON DELETE CASCADE,
    "Status"         TEXT NOT NULL DEFAULT 'pendente'
        CHECK ("Status" IN ('pendente','confirmada','em-fila','presente','ausente','cancelada')),
    "InscritoEm"     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "CheckInEm"      TIMESTAMPTZ,
    "HorasValidadas" NUMERIC(5,2) DEFAULT 0,
    UNIQUE ("AcaoSocialId", "VoluntarioId")
);
CREATE INDEX IF NOT EXISTS "IX_Inscricoes_VoluntarioId" ON "Inscricoes" ("VoluntarioId");
CREATE INDEX IF NOT EXISTS "IX_Inscricoes_Status"       ON "Inscricoes" ("Status");

-- ─── Regras de Cupom (RF8) ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "RegrasCupom" (
    "Id"             SERIAL PRIMARY KEY,
    "EmpresaId"      INT NOT NULL REFERENCES "Empresas"("Id") ON DELETE CASCADE,
    "AcaoSocialId"   INT REFERENCES "AcoesSociais"("Id") ON DELETE SET NULL,
    "Beneficio"      TEXT NOT NULL,
    "Validade"       TIMESTAMPTZ NOT NULL,
    "LimiteEmissao"  INT NOT NULL DEFAULT 0,
    "Elegibilidade"  TEXT NOT NULL DEFAULT '',
    "FormaValidacao" TEXT NOT NULL DEFAULT 'qrcode'
        CHECK ("FormaValidacao" IN ('qrcode','token','manual')),
    "CriadoEm"       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "IX_RegrasCupom_EmpresaId" ON "RegrasCupom" ("EmpresaId");

-- ─── Cupons emitidos (RF6) ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Cupons" (
    "Id"            SERIAL PRIMARY KEY,
    "RegraCupomId"  INT NOT NULL REFERENCES "RegrasCupom"("Id") ON DELETE CASCADE,
    "VoluntarioId"  INT NOT NULL REFERENCES "Voluntarios"("Id") ON DELETE CASCADE,
    "Token"         TEXT NOT NULL,
    "QRCode"        TEXT,
    "Resgatado"     BOOLEAN NOT NULL DEFAULT FALSE,
    "ResgatadoEm"   TIMESTAMPTZ,
    "EmitidoEm"     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Cupons_Token" ON "Cupons" ("Token");

-- ─── Avaliações pós-ação / NPS (RF10) ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Avaliacoes" (
    "Id"             SERIAL PRIMARY KEY,
    "AcaoSocialId"   INT NOT NULL REFERENCES "AcoesSociais"("Id") ON DELETE CASCADE,
    "AutorUserId"    INT NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Nota"           SMALLINT NOT NULL CHECK ("Nota" BETWEEN 0 AND 10),
    "Feedback"       TEXT,
    "CriadoEm"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("AcaoSocialId", "AutorUserId")
);

-- ─── Certificados (RF11) ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Certificados" (
    "Id"             SERIAL PRIMARY KEY,
    "VoluntarioId"   INT NOT NULL REFERENCES "Voluntarios"("Id") ON DELETE CASCADE,
    "AcaoSocialId"   INT NOT NULL REFERENCES "AcoesSociais"("Id") ON DELETE CASCADE,
    "HorasValidadas" NUMERIC(5,2) NOT NULL DEFAULT 0,
    "Url"            TEXT,
    "GeradoEm"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("VoluntarioId", "AcaoSocialId")
);

-- ─── Materiais de pré-requisito por ação (RF14) ────────────────────────────
CREATE TABLE IF NOT EXISTS "MateriaisPreRequisito" (
    "Id"            SERIAL PRIMARY KEY,
    "AcaoSocialId"  INT NOT NULL REFERENCES "AcoesSociais"("Id") ON DELETE CASCADE,
    "Tipo"          TEXT NOT NULL CHECK ("Tipo" IN ('documento','imagem','link')),
    "Titulo"        TEXT NOT NULL,
    "Url"           TEXT NOT NULL,
    "Obrigatorio"   BOOLEAN NOT NULL DEFAULT TRUE
);

-- ─── Seguidores de ONG (RF15) ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "OngFollowers" (
    "Id"        SERIAL PRIMARY KEY,
    "OngId"     INT NOT NULL REFERENCES "Ongs"("Id")  ON DELETE CASCADE,
    "UserId"    INT NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "SeguidoEm" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("OngId", "UserId")
);

-- ═══════════════════════════════════════════════════════════════════════════
-- FIM
-- ═══════════════════════════════════════════════════════════════════════════
