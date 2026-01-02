-- =============================================
-- ATUALIZAÇÃO DA TABELA DE PETIÇÕES
-- =============================================

-- Adicionar colunas faltantes para paridade com PetitionFormData
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS mode TEXT;
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS represented_party TEXT;
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS facts TEXT;
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS requests TEXT;
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS tone TEXT;
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS theses JSONB DEFAULT '[]';
ALTER TABLE petitions ADD COLUMN IF NOT EXISTS reference_content TEXT;

-- Garantir que a coluna content possa ser nula (para rascunhos iniciais)
ALTER TABLE petitions ALTER COLUMN content DROP NOT NULL;

-- Adicionar comentário para documentação
COMMENT ON TABLE petitions IS 'Armazena todas as petições geradas e rascunhos dos usuários.';
