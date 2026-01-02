-- SCRIPT DE DEBUG PARA SUPABASE
-- Execute passo a passo para identificar o problema

-- PASSO 1: Verificar se você tem acesso à tabela auth.users
SELECT 'Testing access to auth.users' as status;

-- PASSO 2: Verificar estrutura da tabela
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
  AND table_schema = 'auth'
ORDER BY ordinal_position;

-- PASSO 3: Listar usuários (versão segura)
SELECT id, email 
FROM auth.users 
LIMIT 3;

-- PASSO 4: Verificar campos de metadata
SELECT id, email,
       CASE 
         WHEN raw_user_meta_data IS NOT NULL THEN 'raw_user_meta_data exists'
         WHEN user_metadata IS NOT NULL THEN 'user_metadata exists'
         ELSE 'no metadata field found'
       END as metadata_status
FROM auth.users 
LIMIT 3;

-- PASSO 5: Se encontrar usuários, tentar atualizar 1 usuário
-- (substitua 'email@exemplo.com' por um email real que exista)
UPDATE auth.users 
SET raw_user_meta_data = '{"role": "admin", "plan": "premium"}'
WHERE email = 'email@exemplo.com' AND id IS NOT NULL;

-- PASSO 6: Verificar resultado
SELECT id, email, raw_user_meta_data,
       raw_user_meta_data->>'role' as role
FROM auth.users 
WHERE email = 'email@exemplo.com';
