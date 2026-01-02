-- Script para criar usuário administrador no Supabase
-- Execute este SQL no painel SQL do Supabase Dashboard

-- 1. Criar usuário admin (se ainda não existir)
-- Você precisa primeiro criar o usuário pelo auth ou usar um existente

-- 2. Promover usuário existente para admin
-- Substitua 'admin@advsenior.com' pelo email do usuário que quer promover

UPDATE auth.users 
SET user_metadata = user_metadata || '{"role": "admin", "plan": "premium", "name": "Administrador Advsenior"}' 
WHERE email = 'admin@advsenior.com';

-- 3. Verificar se foi atualizado
SELECT id, email, user_metadata 
FROM auth.users 
WHERE email = 'admin@advsenior.com';

-- 4. Se não encontrar usuário, crie um novo auth manualmente primeiro
-- Depois execute o UPDATE acima
