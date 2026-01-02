-- ============================================
-- SETUP COMPLETO DO BANCO DE DADOS - ADVSENIOR IA
-- ============================================

-- 1. Habilitar extensão UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Criar tabela de petições
CREATE TABLE IF NOT EXISTS petitions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'filed')),
  document_category TEXT CHECK (document_category IN ('inicial', 'contestacao', 'replica', 'recurso', 'contrato', 'outros')),
  area TEXT,
  action_type TEXT,
  court TEXT,
  parties JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Criar tabela de prazos
CREATE TABLE IF NOT EXISTS deadlines (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  days_left INTEGER GENERATED ALWAYS AS (date - CURRENT_DATE) STORED,
  type TEXT CHECK (type IN ('processual', 'diligencia')),
  status TEXT DEFAULT 'normal' CHECK (status IN ('urgent', 'normal', 'expired')),
  process_number TEXT,
  tribunal TEXT,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Criar tabela de audiências
CREATE TABLE IF NOT EXISTS hearings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  case_number TEXT,
  case_title TEXT NOT NULL,
  date DATE NOT NULL,
  time TIME,
  type TEXT CHECK (type IN ('presencial', 'virtual')),
  location TEXT,
  judge TEXT,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'postponed')),
  tribunal TEXT,
  vara TEXT,
  parties JSONB DEFAULT '[]',
  observations TEXT,
  dje_publication_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Criar tabela de logs de uso
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Criar tabela de publicações DJE
CREATE TABLE IF NOT EXISTS dje_publications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tribunal TEXT NOT NULL,
  publication_date DATE NOT NULL,
  summary TEXT,
  content TEXT,
  process_numbers TEXT[] DEFAULT '{}',
  deadline_id UUID REFERENCES deadlines(id) ON DELETE SET NULL,
  hearing_id UUID REFERENCES hearings(id) ON DELETE SET NULL,
  is_processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Criar tabela de configurações de tribunais
CREATE TABLE IF NOT EXISTS tribunal_configs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tribunal TEXT NOT NULL,
  api_endpoint TEXT,
  api_key TEXT,
  webhook_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, tribunal)
);

-- 8. Índices para performance
CREATE INDEX IF NOT EXISTS idx_petitions_user_id ON petitions(user_id);
CREATE INDEX IF NOT EXISTS idx_petitions_status ON petitions(status);
CREATE INDEX IF NOT EXISTS idx_petitions_created_at ON petitions(created_at);

CREATE INDEX IF NOT EXISTS idx_deadlines_user_id ON deadlines(user_id);
CREATE INDEX IF NOT EXISTS idx_deadlines_date ON deadlines(date);
CREATE INDEX IF NOT EXISTS idx_deadlines_status ON deadlines(status);

CREATE INDEX IF NOT EXISTS idx_hearings_user_id ON hearings(user_id);
CREATE INDEX IF NOT EXISTS idx_hearings_date ON hearings(date);
CREATE INDEX IF NOT EXISTS idx_hearings_status ON hearings(status);

CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_created_at ON usage_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_dje_publications_user_id ON dje_publications(user_id);
CREATE INDEX IF NOT EXISTS idx_dje_publications_date ON dje_publications(publication_date);

-- 9. Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_petitions_updated_at BEFORE UPDATE ON petitions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deadlines_updated_at BEFORE UPDATE ON deadlines
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hearings_updated_at BEFORE UPDATE ON hearings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tribunal_configs_updated_at BEFORE UPDATE ON tribunal_configs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 10. Row Level Security (RLS)
ALTER TABLE petitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE hearings ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dje_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE tribunal_configs ENABLE ROW LEVEL SECURITY;

-- 11. Policies RLS
-- Petições
CREATE POLICY "Users can view own petitions" ON petitions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own petitions" ON petitions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own petitions" ON petitions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own petitions" ON petitions
    FOR DELETE USING (auth.uid() = user_id);

-- Prazos
CREATE POLICY "Users can view own deadlines" ON deadlines
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own deadlines" ON deadlines
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own deadlines" ON deadlines
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own deadlines" ON deadlines
    FOR DELETE USING (auth.uid() = user_id);

-- Audiências
CREATE POLICY "Users can view own hearings" ON hearings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own hearings" ON hearings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own hearings" ON hearings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own hearings" ON hearings
    FOR DELETE USING (auth.uid() = user_id);

-- Logs de uso
CREATE POLICY "Users can view own usage logs" ON usage_logs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage logs" ON usage_logs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- DJE Publicações
CREATE POLICY "Users can view own dje publications" ON dje_publications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own dje publications" ON dje_publications
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Configurações de Tribunais
CREATE POLICY "Users can view own tribunal configs" ON tribunal_configs
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tribunal configs" ON tribunal_configs
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tribunal configs" ON tribunal_configs
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tribunal configs" ON tribunal_configs
    FOR DELETE USING (auth.uid() = user_id);

-- 12. Funções úteis
-- Função para atualizar consumo do usuário
CREATE OR REPLACE FUNCTION update_user_consumption(
    p_user_id UUID,
    p_tokens_used INTEGER DEFAULT 0
)
RETURNS VOID AS $$
BEGIN
    UPDATE auth.users 
    SET 
        raw_user_meta_data = raw_user_meta_data || 
        jsonb_set(
            coalesce(raw_user_meta_data, '{}'::jsonb),
            '{consumption}',
            to_jsonb(coalesce((raw_user_meta_data->>'consumption')::integer, 0) + p_tokens_used)
        )
    WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para log de uso automático
CREATE OR REPLACE FUNCTION log_usage()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO usage_logs (user_id, action, tokens_used, metadata)
    VALUES (
        auth.uid(),
        TG_OP::TEXT || '_' || TG_TABLE_NAME,
        COALESCE(NEW.tokens_used, 0),
        row_to_json(NEW)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13. Views para consultas facilitadas
CREATE OR REPLACE VIEW user_dashboard AS
SELECT 
    u.id,
    u.email,
    u.raw_user_meta_data->>'name' as name,
    u.raw_user_meta_data->>'role' as role,
    u.raw_user_meta_data->>'plan' as plan,
    COUNT(DISTINCT p.id) as total_petitions,
    COUNT(DISTINCT d.id) as total_deadlines,
    COUNT(DISTINCT h.id) as total_hearings,
    COUNT(DISTINCT CASE WHEN d.date >= CURRENT_DATE THEN d.id END) as active_deadlines,
    COUNT(DISTINCT CASE WHEN h.date >= CURRENT_DATE AND h.status = 'scheduled' THEN h.id END) as upcoming_hearings,
    COALESCE(SUM(ul.tokens_used), 0) as total_tokens_used
FROM auth.users u
LEFT JOIN petitions p ON u.id = p.user_id
LEFT JOIN deadlines d ON u.id = d.user_id
LEFT JOIN hearings h ON u.id = h.user_id
LEFT JOIN usage_logs ul ON u.id = ul.user_id
WHERE u.id = auth.uid()
GROUP BY u.id, u.email, u.raw_user_meta_data;

-- 14. Dados de exemplo (opcional)
INSERT INTO petitions (user_id, title, content, status, document_category, area, action_type, court) VALUES
(auth.uid(), 'Petição Inicial - Indenização por Danos Morais', 'Excepcional...', 'completed', 'inicial', 'Cível', 'Responsabilidade Civil', 'TJSP'),
(auth.uid(), 'Contestação - Ação Trabalhista', 'Nos termos...', 'filed', 'contestacao', 'Trabalhista', 'Reclamatória', 'TRT2')
ON CONFLICT DO NOTHING;

INSERT INTO deadlines (user_id, title, description, date, type, status, process_number, tribunal) VALUES
(auth.uid(), 'Apresentar Contestação', 'Prazo para apresentar contestação', CURRENT_DATE + INTERVAL '5 days', 'processual', 'urgent', '1001234-56.2024.8.26.0100', 'TJSP'),
(auth.uid(), 'Cumprir Carta Premonitória', 'Prazo para cumprimento', CURRENT_DATE + INTERVAL '10 days', 'diligencia', 'normal', '2005678-90.2024.8.26.0200', 'TRT2')
ON CONFLICT DO NOTHING;

INSERT INTO hearings (user_id, case_number, case_title, date, time, type, location, judge, status, tribunal, vara) VALUES
(auth.uid(), '1001234-56.2024.8.26.0100', 'Ação de Indenização', CURRENT_DATE + INTERVAL '8 days', '14:30', 'presencial', 'Fórum Central - 3ª Vara Cível', 'Dr. João Silva', 'scheduled', 'TJSP', '3ª Vara Cível'),
(auth.uid(), '2005678-90.2024.8.26.0200', 'Ação Trabalhista', CURRENT_DATE + INTERVAL '10 days', '09:00', 'virtual', 'Google Meet - Sala Virtual', 'Dra. Maria Santos', 'scheduled', 'TRT2', '10ª Vara do Trabalho')
ON CONFLICT DO NOTHING;

-- 15. Permissões para o service role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- 16. Permissões para authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON petitions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON deadlines TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON hearings TO authenticated;
GRANT SELECT, INSERT ON usage_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON dje_publications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON tribunal_configs TO authenticated;
GRANT SELECT ON user_dashboard TO authenticated;

COMMIT;
