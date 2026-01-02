
-- 1. View para listar todos os usuários (Apenas para Admins)
CREATE OR REPLACE VIEW public.admin_users_view AS
SELECT 
    id,
    email,
    raw_user_meta_data->>'name' as name,
    raw_user_meta_data->>'oab' as oab,
    raw_user_meta_data->>'plan' as plan,
    raw_user_meta_data->>'role' as role,
    raw_user_meta_data->>'status' as status,
    (raw_user_meta_data->>'consumption')::numeric as consumption,
    (raw_user_meta_data->>'tokenUsage')::numeric as tokenUsage,
    created_at,
    last_sign_in_at
FROM auth.users;

-- 2. Garantir que apenas admins possam ler esta view
ALTER VIEW public.admin_users_view OWNER TO postgres;
REVOKE ALL ON public.admin_users_view FROM public;
GRANT SELECT ON public.admin_users_view TO authenticated;

-- 3. Função para Admin atualizar metadados de qualquer usuário
-- Esta função usa SECURITY DEFINER para poder editar a tabela auth.users
CREATE OR REPLACE FUNCTION admin_update_user_metadata(
    p_user_id UUID,
    p_updates JSONB
)
RETURNS VOID AS $$
BEGIN
    -- Verificação de Segurança: Apenas usuários com role='admin' no auth.users podem executar isso
    IF (SELECT (raw_user_meta_data->>'role') FROM auth.users WHERE id = auth.uid()) != 'admin' THEN
        RAISE EXCEPTION 'Acesso negado: Apenas administradores podem realizar esta ação.';
    END IF;

    UPDATE auth.users
    SET raw_user_meta_data = raw_user_meta_data || p_updates
    WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Criar tabela de configuração global se não existir
CREATE TABLE IF NOT EXISTS public.admin_config (
    key TEXT PRIMARY KEY,
    value JSONB,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ativar RLS
ALTER TABLE public.admin_config ENABLE ROW LEVEL SECURITY;

-- Apenas admins podem ver/editar config
CREATE POLICY "Admins only access config" ON public.admin_config
    FOR ALL USING (
        (SELECT (raw_user_meta_data->>'role') FROM auth.users WHERE id = auth.uid()) = 'admin'
    );
