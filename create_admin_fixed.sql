-- Script CORRIGIDO para criar usuário administrador no Supabase
-- Execute este SQL no painel SQL do Supabase Dashboard

-- PRIMEIRO: Verifique se o usuário existe
SELECT id, email, user_metadata 
FROM auth.users 
WHERE email = 'admin@advsenior.com';

-- Se o usuário não existir, crie-o primeiro pelo painel do Supabase Auth

-- SEGUNDO: Promover usuário existente para admin (versão corrigida)
UPDATE auth.users 
SET user_metadata = COALESCE(user_metadata, '{}')::jsonb || 
    '{"role": "admin", "plan": "premium", "name": "Administrador Advsenior"}'::jsonb
WHERE email = 'admin@advsenior.com';

-- TERCEIRO: Verificar se foi atualizado corretamente
SELECT id, email, user_metadata, 
       user_metadata->>'role' as role,
       user_metadata->>'plan' as plan,
       user_metadata->>'name' as name
FROM auth.users 
WHERE email = 'admin@advsenior.com';

-- ALTERNATIVA: Se o acima não funcionar, tente esta versão mais simples
UPDATE auth.users 
SET user_metadata = jsonb_set(
    COALESCE(user_metadata, '{}'),
    '{role}',
    '"admin"'::jsonb
)
WHERE email = 'admin@advsenior.com';

-- E depois atualize os outros campos separadamente
UPDATE auth.users 
SET user_metadata = jsonb_set(
    user_metadata,
    '{plan}',
    '"premium"'::jsonb
)
WHERE email = 'admin@advsenior.com';

UPDATE auth.users 
SET user_metadata = jsonb_set(
    user_metadata,
    '{name}',
    '"Administrador Advsenior"'::jsonb
)
WHERE email = 'admin@advsenior.com';

-- VERIFICAÇÃO FINAL
SELECT id, email, user_metadata,
       user_metadata->>'role' as role,
       user_metadata->>'plan' as plan,
       user_metadata->>'name' as name
FROM auth.users 
WHERE email = 'admin@advsenior.com';
