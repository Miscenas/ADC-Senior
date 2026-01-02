import React, { useState, useEffect } from 'react';
import { Page } from '../types';
import {
  FileIcon, CalendarIcon, ClockIcon, TrendingUpIcon,
  ActivityIcon, PenNibIcon, MetadataIcon, CalcIcon,
  ScalesIcon, BellIcon, UserIcon, SettingsIcon, PlusIcon, XIcon, ArrowUpRightIcon,
  CogIcon
} from './Icons';
import { DashboardService, HearingService } from '../services/databaseService';

interface UnifiedDashboardProps {
  onNavigate: (page: Page) => void;
  user: any;
}

const UnifiedDashboard: React.FC<UnifiedDashboardProps> = ({ onNavigate, user }) => {
  const [showAddHearingModal, setShowAddHearingModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    total_petitions: 0,
    total_deadlines: 0,
    total_hearings: 0,
    active_deadlines: 0,
    upcoming_hearings: 0,
    total_tokens_used: 0
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
    if (user?.name) {
      document.title = `Painel - ${user.name} | Advsenior ia`;
    }
    return () => {
      document.title = "Advsenior ia"; // Reset on unmount
    };
  }, [user]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const dashboardStats = await DashboardService.getStats();
      if (dashboardStats) {
        setStats(dashboardStats);
      }

      const activity = await DashboardService.getRecentActivity(5);
      setRecentActivity(activity);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveHearing = async (newHearingData: any) => {
    try {
      setIsLoading(true);
      await HearingService.create({
        case_title: newHearingData.caseTitle,
        case_number: newHearingData.caseNumber,
        date: newHearingData.date,
        time: newHearingData.time,
        type: newHearingData.type,
        location: newHearingData.location,
        judge: newHearingData.judge,
        tribunal: newHearingData.tribunal,
        vara: newHearingData.vara,
        status: 'scheduled'
      });

      setShowAddHearingModal(false);
      loadDashboardData();
    } catch (error) {
      console.error('Erro ao salvar audiência:', error);
      alert('Erro ao salvar audiência.');
    } finally {
      setIsLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'petitions': return <FileIcon className="w-4 h-4" />;
      case 'deadlines': return <CalendarIcon className="w-4 h-4" />;
      case 'hearings': return <ClockIcon className="w-4 h-4" />;
      default: return <ActivityIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-full h-full max-w-[1280px] mx-auto space-y-8 animate-in fade-in duration-500 pb-12 overflow-y-auto custom-scrollbar px-6">
      {/* CABEÇALHO COMPACTO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight capitalize">{user?.name || 'Advogado'}</h2>
          <p className="text-slate-400 dark:text-slate-500 text-sm">Gerencie seu fluxo jurídico com inteligência.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sistemas Online</span>
          </div>
          <button
            onClick={() => onNavigate(Page.Profile)}
            className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
          >
            <CogIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* STATS GRID REFINADO */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Petições', value: stats.total_petitions, icon: <FileIcon className="w-5 h-5" />, color: 'bg-blue-500' },
          { label: 'Prazos', value: stats.active_deadlines, icon: <CalendarIcon className="w-5 h-5" />, color: 'bg-rose-500' },
          { label: 'Audiências', value: stats.total_hearings, icon: <ClockIcon className="w-5 h-5" />, color: 'bg-emerald-500' },
          { label: 'Consumo IA', value: stats.total_tokens_used > 1000 ? `${(stats.total_tokens_used / 1000).toFixed(1)}k` : stats.total_tokens_used, icon: <TrendingUpIcon className="w-5 h-5" />, color: 'bg-indigo-500' }
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:translate-y-[-2px] transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl ${stat.color} text-white flex items-center justify-center shadow-lg shadow-${stat.color.split('-')[1]}-200/50`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white leading-none">{stat.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* FERRAMENTAS PRINCIPAIS */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest">Ações Rápidas</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => onNavigate(Page.CreatePetition)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
                >
                  <PlusIcon className="w-3 h-3" /> Petição
                </button>
                <button
                  onClick={() => setShowAddHearingModal(true)}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg hover:bg-emerald-700 transition-all flex items-center gap-2"
                >
                  <PlusIcon className="w-3 h-3" /> Audiência
                </button>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Redator Forense',
                  desc: 'IA especializada em redação de peças.',
                  icon: <PenNibIcon className="w-6 h-6" />,
                  page: Page.CreatePetition,
                  color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                },
                {
                  title: 'Metadados CNJ',
                  desc: 'Analise processos via número unificado.',
                  icon: <MetadataIcon className="w-6 h-6" />,
                  page: Page.CNJMetadata,
                  color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/20'
                },
                {
                  title: 'Calculadora Jurídica',
                  desc: 'Liquidação e débitos atualizados.',
                  icon: <CalcIcon className="w-6 h-6" />,
                  page: Page.LaborCalc,
                  color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20'
                },
                {
                  title: 'Jurisprudência',
                  desc: 'Busca técnica de precedentes.',
                  icon: <ScalesIcon className="w-6 h-6" />,
                  page: Page.Jurisprudence,
                  color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20'
                }
              ].map((tool, i) => (
                <button
                  key={i}
                  onClick={() => onNavigate(tool.page)}
                  className="group flex items-center gap-4 p-4 rounded-2xl border border-slate-50 dark:border-slate-800 hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-left"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${tool.color}`}>
                    {tool.icon}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">{tool.title}</h4>
                    <p className="text-[11px] text-slate-500 truncate">{tool.desc}</p>
                  </div>
                  <ArrowUpRightIcon className="w-4 h-4 text-slate-300 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* COLUNA LATERAL - ATIVIDADE E ALERTAS */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">Atividade</h3>
                <ActivityIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>

              <div className="space-y-4">
                {recentActivity.length > 0 ? recentActivity.map((activity, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-white/5 flex items-center justify-center text-indigo-500 dark:text-white/50 shrink-0">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-bold text-slate-800 dark:text-white/90 truncate">{activity.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] font-black text-slate-400 dark:text-white/30 uppercase">
                          {activity.status === 'draft' ? 'Rascunho' :
                            activity.status === 'completed' ? 'Finalizado' :
                              activity.status === 'filed' ? 'Protocolado' :
                                activity.status === 'generated' ? 'Gerado' : activity.status}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-white/10" />
                        <span className="text-[9px] font-bold text-slate-400 dark:text-white/30">{new Date(activity.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <p className="text-[11px] text-slate-400 dark:text-white/20 text-center py-4">Nenhuma atividade registrada.</p>
                )}
              </div>

              <button
                onClick={() => onNavigate(Page.MyPetitions)}
                className="w-full mt-6 py-3 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-white/70 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Ver tudo
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-3xl" />
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-500 flex items-center justify-center">
                <BellIcon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Alertas</h3>
            </div>

            <div className="space-y-3">
              {stats.active_deadlines > 0 && (
                <div className="p-3 bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/20 rounded-2xl flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <p className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                    {stats.active_deadlines} prazos pendentes
                  </p>
                </div>
              )}

              {stats.upcoming_hearings > 0 && (
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/20 rounded-2xl flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <p className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                    {stats.upcoming_hearings} audiências próximas
                  </p>
                </div>
              )}

              {stats.active_deadlines === 0 && stats.upcoming_hearings === 0 && (
                <div className="text-center py-4">
                  <p className="text-[11px] text-slate-400 font-medium italic">Sua agenda está em dia!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL ADICIONAR AUDIÊNCIA - REFORMULADO */}
      {showAddHearingModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col animate-in zoom-in-95 duration-300">
            <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Agendar Audiência</h3>
              <button
                onClick={() => setShowAddHearingModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleSaveHearing({
                  caseTitle: formData.get('caseTitle'),
                  caseNumber: formData.get('caseNumber'),
                  date: formData.get('date'),
                  time: formData.get('time'),
                  type: formData.get('type'),
                  location: formData.get('location'),
                  judge: formData.get('judge'),
                  tribunal: formData.get('tribunal'),
                  vara: formData.get('vara'),
                });
              }}
              className="p-8 space-y-5 overflow-y-auto max-h-[70vh]"
            >
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Título do Caso</label>
                <input
                  name="caseTitle"
                  type="text"
                  required
                  placeholder="Ex: Alimentos vs Silva"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Processo</label>
                  <input name="caseNumber" type="text" placeholder="Número CNJ" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Data</label>
                  <input name="date" type="date" required className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Horário</label>
                  <input name="time" type="time" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo</label>
                  <select name="type" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm">
                    <option value="presencial">Presencial</option>
                    <option value="virtual">Virtual</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Local / Link</label>
                <input name="location" type="text" placeholder="Endereço ou meeting link" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl outline-none text-sm" />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setShowAddHearingModal(false)}
                  className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-[2] py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-200/50 hover:bg-indigo-700 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Salvando...' : 'Cadastrar Audiência'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedDashboard;
