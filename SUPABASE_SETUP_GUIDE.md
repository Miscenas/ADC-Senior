# 🚀 Guia Completo: Setup do Supabase para Advsenior IA

## 📋 Passo a Passo

### 1️⃣ **Executar Script SQL no Supabase**

1. **Acesse seu projeto Supabase**: https://supabase.com/dashboard
2. **Selecione seu projeto** (lugpcchjvrjbwacscfte)
3. **Vá para SQL Editor** (menu lateral)
4. **Clique em "New query"**
5. **Copie e cole** todo o conteúdo do arquivo `supabase_setup.sql`
6. **Clique em "Run"** ▶️

### 2️⃣ **Verificar Criação das Tabelas**

Após executar o script, verifique se as tabelas foram criadas:

```sql
-- Verificar tabelas
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

### 3️⃣ **Testar com Dados de Exemplo**

O script já inclui dados de exemplo. Para verificar:

```sql
-- Verificar petições
SELECT * FROM petitions LIMIT 5;

-- Verificar prazos
SELECT * FROM deadlines LIMIT 5;

-- Verificar audiências
SELECT * FROM hearings LIMIT 5;
```

### 4️⃣ **Configurar Permissões (RLS)**

O script já configura as políticas RLS, mas para verificar:

```sql
-- Verificar políticas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public';
```

## 🔧 **Integração com o Código**

### 1️⃣ **Atualizar App.tsx**

Substitua o uso de localStorage pelos novos hooks:

```typescript
// Importar hooks
import { usePetitions, useDeadlines, useHearings, useDashboardStats } from './hooks/useSupabaseData';

// No componente App
function App() {
  const petitions = usePetitions();
  const deadlines = useDeadlines();
  const hearings = useHearings();
  const stats = useDashboardStats();
  
  // Usar petitions.petitions em vez de savedPetitions
  // Usar deadlines.deadlines em vez de mock data
  // etc.
}
```

### 2️⃣ **Migrar Dados Existentes**

Para migrar dados do localStorage:

```typescript
// No login ou dashboard
import { useMigration } from './hooks/useSupabaseData';

function Dashboard() {
  const { migrate, isMigrating } = useMigration();
  
  useEffect(() => {
    // Verificar se há dados para migrar
    const hasOldData = localStorage.getItem('advsenior-petitions');
    if (hasOldData) {
      migrate();
    }
  }, []);
}
```

## 🎯 **Funcionalidades Habilitadas**

### ✅ **Após Setup Completo:**

1. **📄 Petições**
   - Salvar no Supabase automaticamente
   - Sincronização entre dispositivos
   - Backup automático

2. **🗓️ Prazos**
   - Criação e gerenciamento
   - Notificações automáticas
   - Cálculo de dias restantes

3. **📅 Audiências**
   - Agendamento completo
   - Status em tempo real
   - Integração com DJE

4. **📊 Estatísticas**
   - Dashboard em tempo real
   - Histórico de uso
   - Métricas detalhadas

5. **🔄 Sincronização**
   - Dados na nuvem
   - Multi-dispositivo
   - Offline support

## 🔍 **Troubleshooting**

### ❌ **Erro Comum: "relation does not exist"**

**Causa:** Script SQL não foi executado completamente

**Solução:**
1. Verifique se o script rodou sem erros
2. Execute novamente se necessário
3. Verifique logs de erro no Supabase

### ❌ **Erro: "permission denied"**

**Causa:** RLS policies não configuradas

**Solução:**
1. Verifique se as políticas foram criadas
2. Execute o script novamente
3. Teste com usuário autenticado

### ❌ **Erro: "column does not exist"**

**Causa:** Schema desatualizado

**Solução:**
1. Verifique estrutura das tabelas
2. Compare com o script SQL
3. Atualize se necessário

## 🚀 **Próximos Passos**

### 1️⃣ **Testar Funcionalidades**

- Login/cadastro
- Criar petição
- Adicionar prazo
- Agendar audiência
- Ver dashboard

### 2️⃣ **Migração de Dados**

- Executar migração automática
- Verificar dados migrados
- Limpar localStorage

### 3️⃣ **Monitoramento**

- Verificar performance
- Monitorar logs de erro
- Otimizar queries

## 📞 **Suporte**

Se encontrar problemas:

1. **Verifique console** do navegador
2. **Verifique logs** do Supabase
3. **Teste queries** manualmente
4. **Verifique permissões** do usuário

---

## ✅ **Checklist Final**

- [ ] Script SQL executado
- [ ] Tabelas criadas
- [ ] RLS configurado
- [ ] Dados de exemplo inseridos
- [ ] Hooks integrados
- [ ] Migração testada
- [ ] Funcionalidades testadas

**Parabéns! 🎉 Seu sistema agora está 100% integrado com Supabase!**
