// Script para verificar usuários no Supabase
// Execute no console do navegador ou no Node.js com as credenciais corretas

// Se for executar no console do navegador (com o app aberto):
async function checkUsers() {
  try {
    const { data: users, error } = await supabase
      .from('auth.users')
      .select('id, email, user_metadata')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar usuários:', error);
      return;
    }

    console.log('Usuários encontrados:');
    users.forEach(user => {
      console.log(`Email: ${user.email}`);
      console.log(`Role: ${user.user_metadata?.role || 'user'}`);
      console.log(`Plan: ${user.user_metadata?.plan || 'free'}`);
      console.log('---');
    });

    return users;
  } catch (err) {
    console.error('Erro:', err);
  }
}

// Função para promover usuário para admin
async function promoteToAdmin(email) {
  try {
    // Primeiro buscar o usuário
    const { data: userData, error: fetchError } = await supabase.auth.signInWithPassword({
      email: email,
      password: 'senha_temporaria' // Você precisa saber a senha ou usar outro método
    });

    if (fetchError) {
      console.error('Erro ao buscar usuário:', fetchError);
      return;
    }

    // Atualizar metadata
    const { data: updatedUser, error: updateError } = await supabase.auth.updateUser({
      data: {
        user_metadata: {
          ...userData.user.user_metadata,
          role: 'admin',
          plan: 'premium'
        }
      }
    });

    if (updateError) {
      console.error('Erro ao promover usuário:', updateError);
      return;
    }

    console.log('Usuário promovido com sucesso!');
    return updatedUser;
  } catch (err) {
    console.error('Erro:', err);
  }
}

// Execute no console:
// checkUsers();
// promoteToAdmin('email@do.usuario.com');
