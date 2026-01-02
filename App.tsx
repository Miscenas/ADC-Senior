
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import UnifiedDashboard from './components/UnifiedDashboard';
import PetitionWizard from './components/PetitionWizard';
import Editor from './components/Editor';
import JurisprudenceResearch from './components/JurisprudenceResearch';
import LegislationSearch from './components/LegislationSearch';
import CNJMetadataSearch from './components/CNJMetadataSearch';
import LaborCalculator from './components/LaborCalculator';
import Deadlines from './components/Deadlines';
import Hearings from './components/Hearings';
import Profile from './components/Profile';
import Courts from './components/Courts';
import PricingPlan from './components/PricingPlan';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import MyPetitions from './components/MyPetitions';
import { Page, PetitionFormData, User } from './types';
import { generatePetition } from './services/geminiService';
import { LockIcon, CheckIcon } from './components/Icons';
import { PetitionService } from './services/databaseService';

import { supabase } from './services/supabase';

// MOCK LIMPO CONFORME SOLICITADO
const INITIAL_MOCK_PETITIONS: PetitionFormData[] = [];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [activePetition, setActivePetition] = useState<PetitionFormData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Estado para o Modal de Aviso LGPD
  const [showPrivacyWarning, setShowPrivacyWarning] = useState(false);
  const [pendingPetitionData, setPendingPetitionData] = useState<PetitionFormData | null>(null);

  useEffect(() => {
    // Verificar sessão atual ao carregar
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        // Mapear usuário do Supabase para o tipo local User
        const userData: User = {
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata.name || 'Advogado',
          role: session.user.user_metadata.role || 'user',
          plan: session.user.user_metadata.plan || 'free',
          consumption: session.user.user_metadata.consumption || 0,
          tokenUsage: session.user.user_metadata.tokenUsage || 0,
          oab: session.user.user_metadata.oab,
          oab_number: session.user.user_metadata.oab_number,
          oab_state: session.user.user_metadata.oab_state,
          defaultStyle: session.user.user_metadata.defaultStyle
        };
        setUser(userData);
      }
    });

    // Escutar mudanças na autenticação (Login, Logout, etc)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const userData: User = {
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata.name || 'Advogado',
          role: session.user.user_metadata.role || 'user',
          plan: session.user.user_metadata.plan || 'free',
          consumption: session.user.user_metadata.consumption || 0,
          tokenUsage: session.user.user_metadata.tokenUsage || 0,
          oab: session.user.user_metadata.oab,
          oab_number: session.user.user_metadata.oab_number,
          oab_state: session.user.user_metadata.oab_state,
          defaultStyle: session.user.user_metadata.defaultStyle
        };
        setUser(userData);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Novo: Carregar petições do Supabase e gerenciar migração
  useEffect(() => {
    if (user) {
      loadPetitions();
    } else {
      setSavedPetitions([]);
    }
  }, [user]);

  const loadPetitions = async () => {
    try {
      const data = await PetitionService.getAll();

      // Mapear de DatabasePetition para PetitionFormData
      const mapped: PetitionFormData[] = data.map((p: any) => ({
        id: p.id,
        mode: p.mode || 'scratch',
        documentCategory: p.document_category,
        actionType: p.action_type,
        court: p.court,
        area: p.area,
        facts: p.facts || '',
        requests: p.requests || '',
        tone: p.tone || 'Técnico & Impessoal',
        theses: p.theses || [],
        referenceContent: p.reference_content || '',
        status: p.status === 'completed' ? 'completed' : (p.status === 'filed' ? 'filed' : 'generated'),
        createdAt: new Date(p.created_at).getTime(),
        generatedContent: p.content || '',
        activeParties: p.parties?.filter((part: any) => part.type === 'ativa') || [],
        passiveParties: p.parties?.filter((part: any) => part.type === 'passiva') || [],
        representedParty: p.represented_party || 'active'
      }));

      // Verificar se há dados no localStorage para migrar
      const localData = localStorage.getItem('advsenior-petitions');
      if (localData) {
        const parsed = JSON.parse(localData);
        if (parsed.length > 0) {
          console.log('📦 Iniciando migração de petições locais...');
          await PetitionService.migrateFromLocalStorage(parsed);
          localStorage.removeItem('advsenior-petitions'); // Limpar após migrar
          // Recarregar após migração
          const freshData = await PetitionService.getAll();
          const freshMapped: PetitionFormData[] = freshData.map((p: any) => ({
            id: p.id,
            mode: p.mode || 'scratch',
            documentCategory: p.document_category,
            actionType: p.action_type,
            court: p.court,
            area: p.area,
            facts: p.facts || '',
            requests: p.requests || '',
            tone: p.tone || 'Técnico & Impessoal',
            theses: p.theses || [],
            referenceContent: p.reference_content || '',
            status: p.status === 'completed' ? 'completed' : (p.status === 'filed' ? 'filed' : 'generated'),
            createdAt: new Date(p.created_at).getTime(),
            generatedContent: p.content || '',
            activeParties: p.parties?.filter((part: any) => part.type === 'ativa') || [],
            passiveParties: p.parties?.filter((part: any) => part.type === 'passiva') || [],
            representedParty: p.represented_party || 'active'
          }));
          setSavedPetitions(freshMapped);
          return;
        }
      }

      setSavedPetitions(mapped);
    } catch (error) {
      console.error('Erro ao carregar petições:', error);
    }
  };

  const [savedPetitions, setSavedPetitions] = useState<PetitionFormData[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('jurispet-theme') as 'light' | 'dark') || 'light';
  });


  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('jurispet-theme', theme);
  }, [theme]);

  // Modificado: Agora apenas salva os dados temporariamente e abre o modal de aviso
  const handlePetitionWizardComplete = async (data: PetitionFormData) => {
    setPendingPetitionData(data);
    setShowPrivacyWarning(true);
  };

  // Nova função: Executa a geração após o aceite no modal
  const confirmGeneration = async () => {
    if (!pendingPetitionData) return;

    setShowPrivacyWarning(false);
    setIsGenerating(true);

    const finalDataForAI = {
      ...pendingPetitionData,
      referenceContent: pendingPetitionData.referenceContent || user?.defaultStyle
    };

    try {
      const generatedText = await generatePetition(finalDataForAI);
      const finalData: PetitionFormData = {
        ...pendingPetitionData,
        generatedContent: generatedText,
        status: 'generated',
        createdAt: pendingPetitionData.createdAt || Date.now()
      };

      const savedData = await PetitionService.create({
        id: finalData.id,
        title: `${finalData.actionType || finalData.documentCategory || 'Petição'} - ${finalData.activeParties?.[0]?.name || 'Polo Ativo'}`,
        content: finalData.generatedContent,
        status: 'completed',
        document_category: finalData.documentCategory,
        area: finalData.area,
        action_type: finalData.actionType,
        court: finalData.court,
        mode: finalData.mode,
        represented_party: finalData.representedParty,
        facts: finalData.facts,
        requests: finalData.requests,
        tone: finalData.tone,
        theses: finalData.theses,
        reference_content: finalData.referenceContent,
        parties: [
          ...(finalData.activeParties || []).map(p => ({ ...p, type: 'ativa' })),
          ...(finalData.passiveParties || []).map(p => ({ ...p, type: 'passiva' }))
        ]
      });

      loadPetitions(); // Recarregar lista do servidor

      // Criar o objeto final com o ID real do banco (UUID)
      const persistedPetition: PetitionFormData = {
        ...finalData,
        id: savedData.id
      };
      setActivePetition(persistedPetition);
    } catch (err: any) {
      console.error("❌ Erro fatal na geração:", err);
      alert(`Erro ao gerar petição: ${err.message || "Erro desconhecido"}`);
    } finally {
      setIsGenerating(false);
      setPendingPetitionData(null);
    }
  };

  const cancelGeneration = () => {
    setShowPrivacyWarning(false);
    setPendingPetitionData(null);
  };
  const handleSavePetition = useCallback((text: string) => {
    if (!activePetition) return;
    const { uploadedFiles, ...petitionWithoutFiles } = activePetition;
    const completedPetition: PetitionFormData = {
      ...petitionWithoutFiles,
      generatedContent: text,
      status: 'completed',
      createdAt: activePetition.createdAt || Date.now()
    };

    // Salvar no Supabase
    PetitionService.update(completedPetition.id, {
      content: text,
      status: 'completed',
      updated_at: new Date().toISOString()
    }).then(() => loadPetitions());

    setCurrentPage(Page.MyPetitions);
    setTimeout(() => setActivePetition(null), 50);
  }, [activePetition]);

  const handleDeletePetition = useCallback((e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (window.confirm("Deseja realmente excluir permanentemente esta petição?")) {
      PetitionService.delete(id).then(() => loadPetitions());
    }
  }, []);

  const handleToggleFiled = useCallback((e: React.MouseEvent, id: string, currentStatus: string) => {
    e.preventDefault();
    e.stopPropagation();

    const newStatus = currentStatus === 'filed' ? 'completed' : 'filed';
    PetitionService.update(id, {
      status: newStatus as any
    }).then(() => loadPetitions());
  }, []);

  const handlePrintPetition = useCallback((e: React.MouseEvent, petition: PetitionFormData) => {
    e.preventDefault();
    e.stopPropagation();

    if (!petition.generatedContent) {
      alert("Esta petição não possui conteúdo para impressão.");
      return;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>&nbsp;</title>
          <link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600&display=swap" rel="stylesheet">
          <style>
            @page { size: A4; margin: 0mm !important; }
            body { font-family: 'Lora', serif; font-size: 12pt; line-height: 1.5; color: black; padding: 2.5cm 2cm 2.5cm 3cm; }
            p { margin-bottom: 0; padding-bottom: 1em; text-indent: 2.5cm; text-align: justify; }
            h1, h2, h3 { text-align: center; font-size: 14pt; margin-top: 2em; margin-bottom: 1em; text-transform: uppercase; }
          </style>
        </head>
        <body>${petition.generatedContent}</body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.onload = () => { printWindow.print(); printWindow.close(); };
  }, []);

  const handleDownloadPetition = useCallback((e: React.MouseEvent, petition: PetitionFormData) => {
    e.preventDefault();
    e.stopPropagation();

    if (!petition.generatedContent) {
      alert("Esta petição não possui conteúdo para download.");
      return;
    }

    const content = petition.generatedContent;
    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Petição</title>
        <style>
          body { font-family: 'Lora', serif; font-size: 12pt; }
          p { margin-bottom: 0; text-indent: 70pt; text-align: justify; line-height: 1.5; }
          h1, h2, h3 { text-align: center; text-transform: uppercase; font-weight: bold; }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `;
    const blob = new Blob(['\ufeff', header], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${petition.actionType || 'peticao'}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  if (!user) return <Login onLogin={setUser} />;

  const renderContent = () => {
    if (activePetition && (activePetition.status === 'generated' || activePetition.status === 'completed' || activePetition.status === 'draft')) {
      return (
        <div className="fixed inset-0 z-[100] bg-slate-50 dark:bg-slate-950">
          <Editor petition={activePetition} onSave={handleSavePetition} onClose={() => setActivePetition(null)} />
        </div>
      );
    }

    if (isGenerating) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-pulse">
          <div className="w-24 h-24 border-8 border-slate-100 dark:border-slate-800 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-widest">Redigindo Peça Sênior...</p>
        </div>
      );
    }

    switch (currentPage) {
      case Page.Dashboard:
        return <UnifiedDashboard onNavigate={setCurrentPage} user={user} />;
      case Page.CreatePetition:
        return <PetitionWizard onComplete={handlePetitionWizardComplete} user={user} />;
      case Page.MyPetitions:
        return (
          <MyPetitions
            savedPetitions={savedPetitions}
            onNavigate={setCurrentPage}
            onOpenPetition={(pet) => setActivePetition({ ...pet, status: 'generated' })}
            onDeletePetition={handleDeletePetition}
            onToggleFiled={handleToggleFiled}
            onPrintPetition={handlePrintPetition}
            onDownloadPetition={handleDownloadPetition}
          />
        );
      case Page.Jurisprudence: return <JurisprudenceResearch />;
      case Page.Legislation: return <LegislationSearch />;
      case Page.CNJMetadata: return <CNJMetadataSearch />;
      case Page.LaborCalc: return <LaborCalculator />;
      case Page.Deadlines: return <Deadlines />;
      case Page.Hearings: return <Hearings />;
      case Page.Profile: return <Profile user={user} onUpdateUser={setUser} />;
      case Page.Courts: return <Courts />;
      case Page.Plan: return <PricingPlan />;
      case Page.AdminPanel: return <AdminDashboard />;
      default: return <div className="p-20 text-center uppercase font-black text-slate-400">Em desenvolvimento</div>;
    }
  };

  return (
    <Layout currentPage={currentPage} setCurrentPage={setCurrentPage} theme={theme} onToggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')} user={user} onLogout={() => supabase.auth.signOut()}>
      {renderContent()}

      {/* MODAL DE AVISO DE PRIVACIDADE E TRANSFERÊNCIA DE DADOS */}
      {showPrivacyWarning && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 md:p-10 bg-amber-50 dark:bg-amber-900/10 border-b border-amber-100 dark:border-amber-800/30">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-500">
                  <LockIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Aviso de Privacidade</h3>
                  <p className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest">Processamento de Dados por Terceiros</p>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                Para redigir esta petição, os dados do caso (incluindo nomes das partes e fatos narrados) serão enviados de forma criptografada para processamento pela Inteligência Artificial do Google (API Gemini).
              </p>
            </div>

            <div className="p-8 md:p-10 space-y-6">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-3">
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Conformidade LGPD (Lei 13.709/2018)</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-3">
                    <CheckIcon className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Os dados não são utilizados para treinamento do modelo público.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Transferência internacional segura para servidores Google Cloud.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckIcon className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Você mantém a titularidade e controle total das informações.</span>
                  </li>
                </ul>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={cancelGeneration}
                  className="flex-1 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmGeneration}
                  className="flex-[2] py-4 bg-[#0B1120] dark:bg-[#5D5CFF] text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Confirmar e Gerar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
