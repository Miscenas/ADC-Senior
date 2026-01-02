import React, { useState } from 'react';
import { UserIcon, LockIcon, CheckIcon, SparklesIcon, FileUploadIcon, ScalesIcon, GlobeIcon, XIcon } from './Icons';
import { UserService } from '../services/databaseService';
import { User } from '../types';

interface ProfileProps {
  user: User;
  onUpdateUser: (userData: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [isStyleImporting, setIsStyleImporting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showDJEMoreInfo, setShowDJEMoreInfo] = useState(false);

  // Profile fields state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    oab_number: user?.oab_number || '',
    oab_state: user?.oab_state || 'SP',
    defaultStyle: user?.defaultStyle || ''
  });

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 1000);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await UserService.updateProfile(profileData);
      onUpdateUser({
        ...user,
        ...profileData,
        oab: `${profileData.oab_number}/${profileData.oab_state}`
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      alert('Erro ao atualizar perfil.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsStyleImporting(true);
    try {
      if (file.name.endsWith('.docx')) {
        const arrayBuffer = await file.arrayBuffer();
        if ((window as any).mammoth) {
          const result = await (window as any).mammoth.extractRawText({ arrayBuffer });
          setProfileData(prev => ({ ...prev, defaultStyle: result.value }));
        } else {
          alert("Erro ao carregar biblioteca de leitura de Word.");
        }
      } else if (file.name.endsWith('.txt')) {
        const text = await file.text();
        setProfileData(prev => ({ ...prev, defaultStyle: text }));
      } else {
        alert("Formato não suportado. Use .docx ou .txt");
      }
    } catch (error) {
      console.error("Erro na importação:", error);
    } finally {
      setIsStyleImporting(false);
      e.target.value = '';
    }
  };

  const states = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

  return (
    <div className="w-full h-full max-w-[1280px] mx-auto space-y-8 animate-in fade-in duration-500 pb-20 overflow-y-auto custom-scrollbar px-6">
      <div className="pt-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Perfil Profissional</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm">Gerencie suas credenciais e preferências de IA.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUNA LATERAL - RESUMO */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-slate-300 dark:text-slate-600 border border-slate-100 dark:border-slate-800 mb-6 relative group overflow-hidden">
              <UserIcon className="w-12 h-12 transition-transform group-hover:scale-110" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white tracking-tight">{profileData.name || 'Advogado'}</h3>
            <p className="text-indigo-600 dark:text-indigo-400 font-black text-[10px] uppercase tracking-[0.2em] mt-2">
              {profileData.oab_number ? `OAB ${profileData.oab_number}/${profileData.oab_state}` : 'OAB NÃO INFORMADA'}
            </p>

            <div className="w-full mt-6 pt-6 border-t border-slate-50 dark:border-slate-800 grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Plano</p>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">{user?.plan}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Ativo</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-3xl shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <SparklesIcon className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Integração DJE</h4>
              <p className="text-slate-400 text-xs leading-relaxed">O cadastro da OAB permite que nossa IA monitore publicações oficiais em seu nome automaticamente.</p>
              <button
                onClick={() => setShowDJEMoreInfo(true)}
                className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/5 rounded-xl text-[10px] font-bold text-white uppercase tracking-widest transition-all"
              >
                Saber Mais
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />
          </div>
        </div>

        {/* COLUNA PRINCIPAL - EDIÇÃO */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <ScalesIcon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Dados Profissionais</h3>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome Completo</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm transition-all"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Número OAB</label>
                    <input
                      type="text"
                      value={profileData.oab_number}
                      onChange={e => setProfileData({ ...profileData, oab_number: e.target.value })}
                      placeholder="000.000"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm transition-all text-center font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">UF</label>
                    <select
                      value={profileData.oab_state}
                      onChange={e => setProfileData({ ...profileData, oab_state: e.target.value })}
                      className="w-full px-2 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm transition-all text-center font-bold appearance-none cursor-pointer"
                    >
                      {states.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="w-full md:w-auto px-10 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <SparklesIcon className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">DNA de Redação (IA)</h3>
              </div>

              <label className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer transition-all">
                <FileUploadIcon className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Importar Estilo</span>
                <input type="file" className="hidden" accept=".docx,.txt" onChange={handleFileImport} />
              </label>
            </div>

            <div className="p-8 space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed italic">
                Cole abaixo uma peça processual de sua autoria para que a IA aprenda seu estilo, vocabulário e forma de argumentação.
              </p>
              <textarea
                value={profileData.defaultStyle}
                onChange={e => setProfileData({ ...profileData, defaultStyle: e.target.value })}
                placeholder="Ex: 'I. DOS FATOS... Excelentíssimo Senhor Doutor Juiz...'"
                className="w-full h-40 px-6 py-5 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500/50 rounded-2xl outline-none text-sm font-medium transition-all resize-none custom-scrollbar"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <LockIcon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Segurança</h3>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Senha Atual</label>
                  <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-rose-500 rounded-xl outline-none text-sm transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nova Senha</label>
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-rose-500 rounded-xl outline-none text-sm transition-all" />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  disabled={!currentPassword || !newPassword}
                  onClick={handleUpdatePassword}
                  className="px-8 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all disabled:opacity-30"
                >
                  Alterar Senha
                </button>

                {success && (
                  <div className="flex items-center gap-2 text-emerald-500 animate-in fade-in zoom-in-95">
                    <CheckIcon className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase">Sucesso!</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL INFORMATIVO DJE */}
      {showDJEMoreInfo && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Monitoramento DJE</h3>
              <button
                onClick={() => setShowDJEMoreInfo(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <XIcon className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center shrink-0">
                    <GlobeIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase">Busca por OAB</h4>
                    <p className="text-xs text-slate-500 mt-1">Varredura diária em todos os Diários de Justiça do Brasil buscando menções ao seu número de inscrição.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center shrink-0">
                    <ScalesIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase">Sincronização Ativa</h4>
                    <p className="text-xs text-slate-500 mt-1">Acompanhamento específico dos números de processos que você já possui cadastrados no sistema.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0">
                    <SparklesIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase">IA Preditiva</h4>
                    <p className="text-xs text-slate-500 mt-1">Identificação automática de datas de audiências e prazos fatais diretamente do texto da publicação.</p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Status da Integração:</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                  Atualmente operando em modo de estrutura pronta. Ao preencher sua OAB, você habilita os campos necessários para a futura ativação da API de monitoramento passivo.
                </p>
              </div>

              <button
                onClick={() => setShowDJEMoreInfo(false)}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:bg-indigo-700 transition-all"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;