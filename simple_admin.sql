-- Versão mais simples e compatível com Supabase

-- 1. Verificar usuários existentes
SELECT id, email, raw_user_meta_data 
FROM auth.users 
ORDER BY created_at DESC;

-- 2. Promover usuário (use o email real que existe)
-- Substitua 'seu@email.com' pelo email que quer promover

UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || 
    '{"role": "admin", "plan": "premium"}' 
WHERE email = 'seu@email.com';

-- 3. Verificar se funcionou
SELECT id, email, raw_user_meta_data,
       raw_user_meta_data->>'role' as role,
       raw_user_meta_data->>'plan' as plan
FROM auth.users 
WHERE email = 'seu@email.com';

-- 4. Se ainda não funcionar, tente esta abordagem:
UPDATE auth.users 
SET raw_user_meta_data = '{"role": "admin", "plan": "premium", "name": "Admin"}'
WHERE email = 'seu@email.com';
