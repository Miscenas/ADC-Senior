# 🔑 Como Obter Client ID do Google Calendar

## Você já fez: ✅ Ativou a API

Agora siga estes passos no [Google Cloud Console](https://console.cloud.google.com/):

## Passo 1: Configurar Tela de Consentimento OAuth
1. No menu lateral, vá em **APIs e serviços** → **Tela de consentimento OAuth**
2. Escolha **Externo** e clique em **Criar**
3. Preencha:
   - **Nome do app**: Advsenior IA
   - **E-mail de suporte**: seu e-mail
   - **Domínios autorizados**: deixe em branco por enquanto
4. Clique em **Salvar e continuar** até finalizar

## Passo 2: Criar Credenciais
1. No menu lateral, vá em **APIs e serviços** → **Credenciais**
2. Clique em **+ Criar credenciais** → **ID do cliente OAuth 2.0**
3. Configure:
   - **Tipo de aplicativo**: Aplicativo da Web
   - **Nome**: Advsenior Calendar Web
   - **URIs de redirecionamento autorizados**: 
     - `http://localhost:5173`
     - `http://localhost:5173/deadlines`
   - **Origens JavaScript autorizadas**:
     - `http://localhost:5173`
4. Clique em **Criar**

## Passo 3: Copiar Client ID
1. Após criar, aparecerá um popup com:
   - **ID do cliente** (algo como: `123456-abc.apps.googleusercontent.com`)
   - **Chave secreta do cliente** (NÃO precisa para frontend)
2. **Copie apenas o "ID do cliente"**

## Passo 4: Adicionar ao .env.local
Abra o arquivo `.env.local` e adicione:
```
VITE_GOOGLE_CLIENT_ID=seu_client_id_aqui
```

---

**Pronto!** Com isso, a integração funcionará. 🎉
