
import React, { useState } from 'react';
import { User } from '../types';
import { ScalesIcon, LockIcon, MailIcon, SparklesIcon, CheckIcon, XIcon, BookIcon, UserIcon } from './Icons';
import { supabase } from '../services/supabase';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // Para cadastro
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Estado para controlar qual documento está aberto
  const [activeDoc, setActiveDoc] = useState<'terms' | 'privacy' | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!acceptedTerms) {
      setError('Para prosseguir, é necessário aceitar os Termos de Uso e Política de Privacidade.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (isLoginMode) {
        // LOGIN
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        // O App.tsx vai capturar a mudança de sessão, mas podemos passar dados extras se necessário
        // Aqui apenas garantimos que não houve erro

      } else {
        // CADASTRO
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: name || email.split('@')[0],
              role: 'user',
              plan: 'free'
            }
          }
        });

        if (error) throw error;

        setSuccessMessage('Cadastro realizado com sucesso! Verifique seu e-mail para confirmar a conta.');
        setIsLoginMode(true); // Voltar para login
        setIsLoading(false);
        return;
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let msg = 'Ocorreu um erro na autenticação.';
      if (err.message.includes('Invalid login credentials')) msg = 'E-mail ou senha incorretos.';
      else if (err.message.includes('User already registered')) msg = 'Este e-mail já está cadastrado.';
      else if (err.message) msg = `Erro: ${err.message}`; // Fallback para mostrar o erro real

      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const openDoc = (e: React.MouseEvent, type: 'terms' | 'privacy') => {
    e.preventDefault();
    e.stopPropagation();
    setActiveDoc(type);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 relative">
      <div className="w-full max-w-[480px] space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="text-center space-y-6">
          <div className="inline-flex bg-[#5D5CFF] w-20 h-20 rounded-3xl items-center justify-center text-white shadow-2xl shadow-indigo-200 dark:shadow-none mb-4">
            <ScalesIcon className="w-12 h-12" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Advsenior ia</h1>
            <p className="text-slate-400 dark:text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">Gestão Jurídica de Alta Performance</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-10 md:p-12 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-3xl">

          {/* Tabs Login/Cadastro */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-8">
            <button
              type="button"
              onClick={() => setIsLoginMode(true)}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isLoginMode ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => setIsLoginMode(false)}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${!isLoginMode ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Cadastrar
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">

            {!isLoginMode && (
              <div className="space-y-2 animate-in slide-in-from-top-2">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Nome Completo</label>
                <div className="relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Seu Nome"
                    className="w-full pl-14 pr-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 rounded-3xl outline-none font-bold text-slate-800 dark:text-white transition-all shadow-inner"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">E-mail</label>
              <div className="relative">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600">
                  <MailIcon className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="seu@email.com"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 rounded-3xl outline-none font-bold text-slate-800 dark:text-white transition-all shadow-inner"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Senha</label>
              <div className="relative">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600">
                  <LockIcon className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 rounded-3xl outline-none font-bold text-slate-800 dark:text-white transition-all shadow-inner"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* CONSENTIMENTO LGPD */}
            <label className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all group">
              <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${acceptedTerms ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 dark:border-slate-600 group-hover:border-indigo-400'}`}>
                {acceptedTerms && <CheckIcon className="w-3.5 h-3.5 text-white" />}
              </div>
              <input
                type="checkbox"
                className="hidden"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <div className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-400 font-medium">
                Concordo com os
                <button onClick={(e) => openDoc(e, 'terms')} className="font-bold text-indigo-600 underline mx-1 hover:text-indigo-500">Termos</button>
                e
                <button onClick={(e) => openDoc(e, 'privacy')} className="font-bold text-indigo-600 underline mx-1 hover:text-indigo-500">Privacidade</button>.
              </div>
            </label>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center animate-in fade-in border border-red-100 dark:border-red-900/30">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center animate-in fade-in border border-emerald-100 dark:border-emerald-900/30">
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center justify-center gap-3 ${!acceptedTerms
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-[#0B1120] dark:bg-[#5D5CFF] text-white hover:scale-[1.02] active:scale-95'
                }`}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white animate-spin rounded-full"></div>
              ) : (
                isLoginMode ? 'ACESSAR SISTEMA' : 'CRIAR CONTA'
              )}
            </button>
          </form>

          {/* Dica de Acesso */}
          {isLoginMode && (
            <div className="mt-8 text-center">
              <p className="text-[10px] text-slate-400 font-medium">Esqueceu a senha? Entre em contato com o suporte.</p>
            </div>
          )}
        </div>

        <div className="text-center">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Ambiente Seguro & Criptografado</p>
        </div>
      </div>

      {/* MODAL DE DOCUMENTOS JURÍDICOS (Mantido igual) */}
      {activeDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl h-[80vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  {activeDoc === 'terms' ? <BookIcon className="w-6 h-6" /> : <LockIcon className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                    {activeDoc === 'terms' ? 'Termos de Uso' : 'Política de Privacidade'}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Advsenior IA • LGPD Compliance</p>
                </div>
              </div>
              <button onClick={() => setActiveDoc(null)} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-400">
                <XIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar text-justify text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              {/* Conteúdo simplificado para brevidade, mas mantendo a ideia */}
              <p>Ao utilizar a plataforma, você concorda com o processamento de dados para fins de geração de peças jurídicas.</p>
              <br />
              <p>Seus dados são protegidos e utilizamos criptografia de ponta a ponta.</p>
            </div>

            <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex justify-end">
              <button
                onClick={() => {
                  setAcceptedTerms(true);
                  setActiveDoc(null);
                }}
                className="px-8 py-4 bg-[#0B1120] dark:bg-[#5D5CFF] text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                Li e Concordo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
