
import React from 'react';
import { Page, PetitionFormData } from '../types';
import {
  PlusIcon, FileIcon, BookIcon, MetadataIcon,
  CalcIcon, CalendarIcon, GlobeIcon, CardIcon, UserIcon, PenNibIcon, PlugIcon, BuildingIcon
} from './Icons';

interface DashboardProps {
  onNavigate: (page: Page) => void;
  recentPetitions: PetitionFormData[];
  onOpenPetition: (petition: PetitionFormData) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, recentPetitions, onOpenPetition }) => {
  // Lógica para converter minutos economizados em horas se for maior que 60
  const totalMinutes = recentPetitions.length * 15;
  const timeDisplay = totalMinutes >= 60
    ? `${(totalMinutes / 60).toFixed(1).replace('.', ',')}h`
    : `${totalMinutes} min`;

  const stats = [
    { label: 'Petições Criadas', value: recentPetitions.length.toString(), icon: <FileIcon />, color: 'bg-blue-500' },
    { label: 'Tempo Estimado Salvo', value: timeDisplay, icon: <PlusIcon />, color: 'bg-emerald-500' },
  ];

  const tools = [
    { id: Page.CreatePetition, label: 'Nova Petição', desc: 'Criar peça do zero ou via upload', icon: <PenNibIcon />, color: 'text-indigo-600', bgColor: 'bg-indigo-50 dark:bg-indigo-900/20' },
    { id: Page.MyPetitions, label: 'Minhas Petições', desc: 'Acesse seu acervo de peças', icon: <FileIcon />, color: 'text-amber-500', bgColor: 'bg-amber-50 dark:bg-amber-900/20' },
    { id: Page.Jurisprudence, label: 'Jurisprudência', desc: 'Pesquisa em tempo real com IA', icon: <BookIcon />, color: 'text-blue-500', bgColor: 'bg-blue-50 dark:bg-blue-900/20' },
    { id: Page.CNJMetadata, label: 'Metadados CNJ', desc: 'Consulta técnica de processos', icon: <MetadataIcon />, color: 'text-slate-500', bgColor: 'bg-slate-100 dark:bg-slate-800' },
    { id: Page.LaborCalc, label: 'Calculadora', desc: 'Simulação rescisória CLT 2025', icon: <CalcIcon />, color: 'text-emerald-500', bgColor: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { id: Page.Deadlines, label: 'Prazos', desc: 'Gestão e alertas de e-mail', icon: <CalendarIcon />, color: 'text-fuchsia-500', bgColor: 'bg-fuchsia-50 dark:bg-fuchsia-900/20' },
    { id: Page.Courts, label: 'Tribunais', desc: 'Links e consultas externas', icon: <BuildingIcon />, color: 'text-cyan-500', bgColor: 'bg-cyan-50 dark:bg-cyan-900/20' },
    { id: Page.Plan, label: 'Assinatura', desc: 'Gerenciar plano e créditos', icon: <CardIcon />, color: 'text-slate-600', bgColor: 'bg-slate-100 dark:bg-slate-800' },
    { id: Page.Profile, label: 'Perfil e Conta', desc: 'Dados do advogado e OAB', icon: <UserIcon />, color: 'text-slate-400', bgColor: 'bg-slate-50 dark:bg-slate-800/50' },
  ];

  return (
    <div className="w-full space-y-12 animate-in fade-in duration-700 pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-4xl font-black text-[#0B1120] dark:text-white uppercase tracking-tight">Painel Jurídico</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Gerencie seu escritório com o poder da Inteligência Artificial.</p>
        </div>

        <button
          onClick={() => onNavigate(Page.CreatePetition)}
          className="bg-[#5D5CFF] hover:bg-[#4a49cc] text-white font-black text-xs uppercase tracking-[0.2em] px-10 py-5 rounded-[1.5rem] flex items-center gap-3 transition-all transform hover:scale-105 shadow-xl shadow-indigo-500/20 group"
        >
          <PenNibIcon className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
          Nova Petição Inteligente
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] dark:shadow-none flex items-center gap-8 group">
            <div className={`${stat.color} p-5 rounded-3xl text-white shadow-lg group-hover:scale-110 transition-transform`}>
              {React.cloneElement(stat.icon as React.ReactElement, { className: "w-8 h-8" })}
            </div>
            <div>
              <p className="text-xs font-black text-slate-400 dark:text-slate-500 tracking-widest uppercase mb-1">{stat.label}</p>
              <p className="text-4xl font-black text-slate-800 dark:text-white tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Tools Hub */}
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-2 h-8 bg-[#5D5CFF] rounded-full"></div>
          <h3 className="font-black text-slate-800 dark:text-white text-xl tracking-widest uppercase">Atalhos e Ferramentas</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => onNavigate(tool.id)}
              className="flex items-center gap-6 p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] hover:border-[#5D5CFF] transition-all text-left group shadow-sm hover:shadow-xl hover:-translate-y-1"
            >
              <div className={`p-5 ${tool.bgColor} ${tool.color} rounded-2xl group-hover:scale-110 transition-transform shadow-sm`}>
                {React.cloneElement(tool.icon as React.ReactElement, { className: "w-8 h-8" })}
              </div>
              <div>
                <p className="font-black text-slate-900 dark:text-white text-lg uppercase tracking-tight">{tool.label}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">{tool.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-8 pt-8 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
            <h3 className="font-black text-slate-800 dark:text-white text-xl tracking-widest uppercase">Atividade Recente</h3>
          </div>
          <button
            onClick={() => onNavigate(Page.MyPetitions)}
            className="text-[#5D5CFF] text-[10px] font-black tracking-[0.2em] uppercase hover:underline"
          >
            Ver Histórico Completo
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {recentPetitions.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 uppercase font-black text-xs tracking-widest">
              Nenhuma petição gerada recentemente.
            </div>
          ) : (
            recentPetitions.map((pet) => (
              <div
                key={pet.id}
                onClick={() => onOpenPetition(pet)}
                className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] hover:border-[#5D5CFF] flex flex-col md:flex-row md:items-center justify-between cursor-pointer transition-all group shadow-sm hover:shadow-lg"
              >
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 flex items-center justify-center group-hover:text-indigo-500 transition-colors">
                    <FileIcon className="w-8 h-8" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-slate-800 dark:text-white text-lg leading-tight mb-1 truncate">
                      {pet.activeParties?.[0]?.name || 'Polo Ativo'} vs {pet.passiveParties?.[0]?.name || 'Polo Passivo'}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        {new Date(pet.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                      <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                      <span className="text-[10px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest">
                        {pet.actionType || 'Petição Geral'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 md:mt-0 flex items-center gap-4">
                  <span className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase shadow-sm ${pet.status === 'draft' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                    pet.status === 'generated' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' :
                      pet.status === 'filed' ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white'
                    }`}>
                    {pet.status === 'draft' ? 'Rascunho' : pet.status === 'generated' ? 'Pronta para Revisão' : pet.status === 'filed' ? 'Protocolado' : 'Finalizada'}
                  </span>
                  <div className="hidden md:flex w-10 h-10 items-center justify-center text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
