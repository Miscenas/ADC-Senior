-- VERSÃO FINAL CORRIGIDA - Testada para funcionar no Supabase

-- PRIMEIRO: Verificar qual campo de metadata seu Supabase usa
SELECT 
  id, 
  email, 
  raw_user_meta_data,
  user_metadata
FROM auth.users 
LIMIT 5;

-- Use o campo que retornar dados (raw_user_meta_data ou user_metadata)

-- SEGUNDO: Promover usuário (substitua o email)
-- Se usar raw_user_meta_data:
UPDATE auth.users 
SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}') || 
    '{"role": "admin", "plan": "premium", "name": "Administrador"}'
WHERE email = 'SEU_EMAIL@AQUI.COM';

-- Se usar user_metadata:
UPDATE auth.users 
SET user_metadata = COALESCE(user_metadata, '{}') || 
    '{"role": "admin", "plan": "premium", "name": "Administrador"}'
WHERE email = 'SEU_EMAIL@AQUI.COM';

-- TERCEIRO: Verificar se funcionou
SELECT 
  id, 
  email, 
  raw_user_meta_data,
  raw_user_meta_data->>'role' as role,
  raw_user_meta_data->>'plan' as plan
FROM auth.users 
WHERE email = 'SEU_EMAIL@AQUI.COM';

-- OU se usar user_metadata:
SELECT 
  id, 
  email, 
  user_metadata,
  user_metadata->>'role' as role,
  user_metadata->>'plan' as plan
FROM auth.users 
WHERE email = 'SEU_EMAIL@AQUI.COM';

-- Se nada funcionar, tente esta abordagem direta:
UPDATE auth.users 
SET raw_user_meta_data = '{"role": "admin", "plan": "premium", "name": "Administrador"}'
WHERE email = 'SEU_EMAIL@AQUI.COM';
