import React, { useState } from 'react';
import { Page, PetitionFormData } from '../types';
import {
    FileIcon, TrashIcon, PlusIcon, CalendarIcon,
    CheckIcon, PrinterIcon, DownloadIcon,
    MapPinIcon, TagIcon, BriefcaseIcon, GridIcon, MenuIcon, ExternalLinkIcon
} from './Icons';

interface MyPetitionsProps {
    savedPetitions: PetitionFormData[];
    onNavigate: (page: Page) => void;
    onOpenPetition: (petition: PetitionFormData) => void;
    onDeletePetition: (e: React.MouseEvent, id: string) => void;
    onToggleFiled: (e: React.MouseEvent, id: string) => void;
    onPrintPetition: (e: React.MouseEvent, petition: PetitionFormData) => void;
    onDownloadPetition: (e: React.MouseEvent, petition: PetitionFormData) => void;
}

const MyPetitions: React.FC<MyPetitionsProps> = ({
    savedPetitions,
    onNavigate,
    onOpenPetition,
    onDeletePetition,
    onToggleFiled,
    onPrintPetition,
    onDownloadPetition
}) => {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Função para identificar o tribunal correto com base nos dados da petição
    const getTribunalLink = (petition: PetitionFormData) => {
        const court = petition.court?.toLowerCase() || '';
        const category = petition.documentCategory?.toLowerCase() || '';
        const action = petition.actionType?.toLowerCase() || '';

        // Mapeamento de tribunais baseado na competência
        const tribunalMap: { [key: string]: { name: string; url: string } } = {
            // STF
            'stf': { name: 'STF', url: 'https://portal.stf.jus.br/peticionamento/' },
            'supremo tribunal federal': { name: 'STF', url: 'https://portal.stf.jus.br/peticionamento/' },
            
            // STJ
            'stj': { name: 'STJ', url: 'https://www.stj.jus.br/peticionamento-eletronico/' },
            'superior tribunal de justiça': { name: 'STJ', url: 'https://www.stj.jus.br/peticionamento-eletronico/' },
            
            // TST
            'tst': { name: 'TST', url: 'https://pje.tst.jus.br/' },
            'tribunal superior do trabalho': { name: 'TST', url: 'https://pje.tst.jus.br/' },
            
            // Tribunais Estaduais - por estado
            'são paulo': { name: 'TJSP', url: 'https://esaj.tjsp.jus.br/' },
            'sp': { name: 'TJSP', url: 'https://esaj.tjsp.jus.br/' },
            'tjsp': { name: 'TJSP', url: 'https://esaj.tjsp.jus.br/' },
            
            'rio de janeiro': { name: 'TJRJ', url: 'https://pje.tjrj.jus.br/' },
            'rj': { name: 'TJRJ', url: 'https://pje.tjrj.jus.br/' },
            'tjrj': { name: 'TJRJ', url: 'https://pje.tjrj.jus.br/' },
            
            'minas gerais': { name: 'TJMG', url: 'https://pje.tjmg.jus.br/' },
            'mg': { name: 'TJMG', url: 'https://pje.tjmg.jus.br/' },
            'tjmg': { name: 'TJMG', url: 'https://pje.tjmg.jus.br/' },
            
            'rio grande do sul': { name: 'TJRS', url: 'https://pje.tjrs.jus.br/' },
            'rs': { name: 'TJRS', url: 'https://pje.tjrs.jus.br/' },
            'tjrs': { name: 'TJRS', url: 'https://pje.tjrs.jus.br/' },
            
            'paraná': { name: 'TJPR', url: 'https://pje.pr.jus.br/' },
            'pr': { name: 'TJPR', url: 'https://pje.pr.jus.br/' },
            'tjpr': { name: 'TJPR', url: 'https://pje.pr.jus.br/' },
            
            'bahia': { name: 'TJBA', url: 'https://pje.tjba.jus.br/' },
            'ba': { name: 'TJBA', url: 'https://pje.tjba.jus.br/' },
            'tjba': { name: 'TJBA', url: 'https://pje.tjba.jus.br/' },
            
            // Tribunais Federais - TRFs
            'trf1': { name: 'TRF1', url: 'https://pje1g.trf1.jus.br/' },
            'trf 1': { name: 'TRF1', url: 'https://pje1g.trf1.jus.br/' },
            'trf2': { name: 'TRF2', url: 'https://pje.trf2.jus.br/' },
            'trf 2': { name: 'TRF2', url: 'https://pje.trf2.jus.br/' },
            'trf3': { name: 'TRF3', url: 'https://pje.trf3.jus.br/' },
            'trf 3': { name: 'TRF3', url: 'https://pje.trf3.jus.br/' },
            'trf4': { name: 'TRF4', url: 'https://pje.trf4.jus.br/' },
            'trf 4': { name: 'TRF4', url: 'https://pje.trf4.jus.br/' },
            'trf5': { name: 'TRF5', url: 'https://pje.trf5.jus.br/' },
            'trf 5': { name: 'TRF5', url: 'https://pje.trf5.jus.br/' },
            
            // Tribunais Trabalhistas - TRTs
            'trt1': { name: 'TRT1', url: 'https://pje.trt1.jus.br/' },
            'trt 1': { name: 'TRT1', url: 'https://pje.trt1.jus.br/' },
            'trt2': { name: 'TRT2', url: 'https://pje.trt2.jus.br/' },
            'trt 2': { name: 'TRT2', url: 'https://pje.trt2.jus.br/' },
            'trt3': { name: 'TRT3', url: 'https://pje.trt3.jus.br/' },
            'trt 3': { name: 'TRT3', url: 'https://pje.trt3.jus.br/' },
            'trt15': { name: 'TRT15', url: 'https://pje.trt15.jus.br/' },
            'trt 15': { name: 'TRT15', url: 'https://pje.trt15.jus.br/' },
        };

        // Verificar por área/trabalho primeiro (prioridade alta)
        if (petition.area?.toLowerCase() === 'trabalho' || 
            petition.area?.toLowerCase() === 'trabalhista' ||
            court.includes('trabalho') || 
            category.includes('trabalho') || 
            category.includes('trabalhista') || 
            category.includes('reclamatória') ||
            category.includes('reclamatoria') ||
            action.includes('trabalho') ||
            action.includes('trabalhista') ||
            action.includes('reclamatória') ||
            action.includes('reclamatoria') ||
            action.includes('rescisão') ||
            action.includes('rescisao') ||
            action.includes('demissão') ||
            action.includes('demissao')) {
            return { name: 'TST', url: 'https://pje.tst.jus.br/' };
        }

        // Verificar por federal
        if (court.includes('federal') || category.includes('federal')) {
            return { name: 'TRF1', url: 'https://pje1g.trf1.jus.br/' };
        }

        // Buscar por correspondência exata nos tribunais mapeados
        for (const [key, tribunal] of Object.entries(tribunalMap)) {
            if (court.includes(key) || category.includes(key) || action.includes(key)) {
                return tribunal;
            }
        }

        // Padrão: TJSP para casos genéricos
        return { name: 'TJSP', url: 'https://esaj.tjsp.jus.br/' };
    };

    const handlePeticionamento = (petition: PetitionFormData) => {
        const tribunal = getTribunalLink(petition);
        console.log('🔍 Debug - Petição:', {
            area: petition.area,
            court: petition.court,
            category: petition.documentCategory,
            action: petition.actionType,
            tribunalIdentificado: tribunal.name
        });
        window.open(tribunal.url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="w-full h-full max-w-[1400px] mx-auto space-y-12 px-4 pb-20 overflow-y-auto custom-scrollbar">
            {/* CABEÇALHO */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6 shrink-0">
                <div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Acervo de Petições</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-base">Gerencie suas peças processuais salvas.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-1.5 flex items-center gap-1 shadow-sm hidden md:flex">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                            title="Ver em Grade"
                        >
                            <GridIcon className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                            title="Ver em Lista"
                        >
                            <MenuIcon className="w-5 h-5" />
                        </button>
                    </div>

                    <button onClick={() => onNavigate(Page.CreatePetition)} className="bg-[#5D5CFF] text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl flex items-center gap-3 hover:scale-105 transition-all">
                        <PlusIcon className="w-5 h-5" /> Nova Petição
                    </button>
                </div>
            </div>

            {/* LISTA DE PETIÇÕES */}
            {savedPetitions.length === 0 ? (
                <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 shadow-inner">
                    <FileIcon className="w-16 h-16 mx-auto text-slate-200 dark:text-slate-700 mb-6" />
                    <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-widest">Seu acervo está vazio</h3>
                </div>
            ) : (
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 xl:grid-cols-2 gap-6 pb-16' : 'flex flex-col gap-3 pb-16'}>
                    {savedPetitions.map((pet) => (
                        <div
                            key={pet.id}
                            className={
                                viewMode === 'grid'
                                    ? `group bg-white dark:bg-slate-950 rounded-[2rem] border-2 transition-all relative overflow-hidden flex flex-col p-6 gap-6 ${pet.status === 'filed' ? 'border-emerald-500 shadow-emerald-500/10' : 'border-slate-100 dark:border-slate-800 hover:border-[#5D5CFF] shadow-sm hover:shadow-xl'}`
                                    : `group bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 px-5 py-3 rounded-xl flex items-center justify-between gap-4 transition-all shadow-sm hover:shadow-md`
                            }
                        >
                            {viewMode === 'grid' ? (
                                <>
                                    <div className="flex items-start justify-between gap-4">
                                        <div
                                            className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer"
                                            onClick={() => onOpenPetition(pet)}
                                        >
                                            <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                                <FileIcon className="w-7 h-7" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-lg font-black text-slate-700 dark:text-slate-100 flex flex-wrap items-center gap-2 truncate uppercase tracking-tight group-hover:text-indigo-600 transition-colors">
                                                    <span className="truncate max-w-[150px]">{pet.activeParties?.[0]?.name || 'Polo Ativo'}</span>
                                                    <span className="text-slate-300 dark:text-slate-700 font-medium italic text-xs">VS</span>
                                                    <span className="truncate max-w-[150px]">{pet.passiveParties?.[0]?.name || 'Polo Passivo'}</span>
                                                </h4>
                                                <div className="flex items-center gap-3 mt-2">
                                                    <span className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em]">{pet.area || 'CIVEL'}</span>
                                                    <span className="flex items-center gap-1.5 text-slate-400 dark:text-slate-600 text-[10px] font-bold">
                                                        <CalendarIcon className="w-3.5 h-3.5" /> {new Date(pet.createdAt).toLocaleDateString('pt-BR')}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Ações Rápidas no Topo do Card */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handlePeticionamento(pet)}
                                                className="p-2 text-slate-300 hover:text-cyan-600 transition-colors rounded-lg"
                                                title={`Protocolar no ${getTribunalLink(pet).name}`}
                                            >
                                                <ExternalLinkIcon className="w-5 h-5" />
                                            </button>
                                            <div className="h-4 w-px bg-slate-100 dark:bg-slate-800 mx-1"></div>
                                            <button
                                                type="button"
                                                onClick={(e) => onToggleFiled(e, pet.id)}
                                                className={`p-2 transition-colors rounded-lg ${pet.status === 'filed' ? 'text-emerald-500 bg-emerald-50' : 'text-slate-300 hover:text-emerald-500'}`}
                                                title={pet.status === 'filed' ? "Protocolado (Clique para desfazer)" : "Marcar como Protocolado"}
                                            >
                                                <CheckIcon className="w-5 h-5" />
                                            </button>
                                            <div className="h-4 w-px bg-slate-100 dark:bg-slate-800 mx-1"></div>
                                            <button type="button" onClick={(e) => onPrintPetition(e, pet)} className="p-2 text-slate-300 hover:text-indigo-600 transition-colors" title="Imprimir"><PrinterIcon className="w-5 h-5" /></button>
                                            <button type="button" onClick={(e) => onDownloadPetition(e, pet)} className="p-2 text-slate-300 hover:text-indigo-600 transition-colors" title="Baixar"><DownloadIcon className="w-5 h-5" /></button>
                                            <button
                                                type="button"
                                                onClick={(e) => onDeletePetition(e, pet.id)}
                                                className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                                                title="Excluir"
                                            >
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Footer com Metadados Completos (Compacto) */}
                                    <div className="flex flex-col gap-2 pt-4 border-t border-slate-50 dark:border-slate-800/60">
                                        {/* Linha 1: Competência */}
                                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                            <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                                            <span className="text-[10px] font-bold uppercase tracking-wide truncate max-w-full" title={pet.court}>
                                                {pet.court || 'Competência não definida'}
                                            </span>
                                        </div>

                                        {/* Linha 2: Classe e Assunto */}
                                        <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500">
                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                                <TagIcon className="w-3.5 h-3.5 shrink-0" />
                                                <span className="text-[10px] font-bold uppercase tracking-wide truncate" title={pet.documentCategory}>
                                                    {pet.documentCategory || 'Classe ND'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 min-w-0 flex-1 border-l border-slate-100 dark:border-slate-800 pl-4">
                                                <BriefcaseIcon className="w-3.5 h-3.5 shrink-0" />
                                                <span className="text-[10px] font-bold uppercase tracking-wide truncate" title={pet.actionType}>
                                                    {pet.actionType || 'Assunto ND'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div
                                        className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer"
                                        onClick={() => onOpenPetition(pet)}
                                    >
                                        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                                            <FileIcon className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-black text-slate-700 dark:text-slate-200 uppercase truncate">
                                                {pet.activeParties?.[0]?.name || 'Polo Ativo'} vs {pet.passiveParties?.[0]?.name || 'Polo Passivo'}
                                            </h4>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{pet.area || 'CÍVEL'}</span>
                                                <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{new Date(pet.createdAt).toLocaleDateString('pt-BR')}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6 shrink-0 z-10 relative">
                                        <span className={`px-4 py-1.5 rounded-lg text-[9px] font-black tracking-widest uppercase ${pet.status === 'draft' ? 'bg-amber-100 text-amber-700' :
                                            pet.status === 'filed' ? 'bg-emerald-500 text-white' :
                                                'bg-indigo-100 text-indigo-700'
                                            }`}>
                                            {pet.status === 'draft' ? 'Rascunho' : pet.status === 'filed' ? 'Protocolado' : 'Pronta'}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handlePeticionamento(pet)}
                                                className="p-2 text-slate-400 hover:text-cyan-600 transition-colors"
                                                title={`Protocolar no ${getTribunalLink(pet).name}`}
                                            >
                                                <ExternalLinkIcon className="w-5 h-5" />
                                            </button>
                                            <button type="button" onClick={(e) => onPrintPetition(e, pet)} className="p-2 text-slate-400 hover:text-indigo-600" title="Imprimir"><PrinterIcon className="w-5 h-5" /></button>
                                            <button type="button" onClick={(e) => onDownloadPetition(e, pet)} className="p-2 text-slate-400 hover:text-indigo-600" title="Baixar"><DownloadIcon className="w-5 h-5" /></button>
                                            <button
                                                type="button"
                                                className="p-2 w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all ml-2"
                                                onClick={(e) => onDeletePetition(e, pet.id)}
                                                title="Excluir"
                                            >
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyPetitions;
