
import React, { useState } from 'react';
import { searchLegislation, LegislationResult } from '../services/geminiService';
import { SparklesIcon, SendIcon, ScalesIcon, GlobeIcon, BookIcon, CheckIcon } from './Icons';

const LegislationSearch: React.FC = () => {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LegislationResult | null>(null);

  const fastNorms = [
    { label: "Constituição", search: "Constituição Federal de 1988" },
    { label: "Código Civil", search: "Código Civil Brasileiro Lei 10406" },
    { label: "CPC", search: "Código de Processo Civil Lei 13105" },
    { label: "CLT", search: "Consolidação das Leis do Trabalho" },
    { label: "Código Penal", search: "Código Penal Decreto-Lei 2848" },
    { label: "ECA", search: "Estatuto da Criança e do Adolescente Lei 8069" }
  ];

  const handleSearch = async (overrideQuery?: string) => {
    const activeQuery = overrideQuery || query;
    if (!activeQuery.trim()) return;

    setIsLoading(true);
    setResult(null);
    try {
      const data = await searchLegislation(activeQuery);
      setResult(data);
    } catch (error) {
      alert("Erro ao consultar legislação. Verifique sua conexão.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-4">
        <div className="inline-flex p-4 bg-red-50 dark:bg-red-900/20 rounded-3xl mb-4">
          <ScalesIcon className="w-10 h-10 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Legislação Brasileira</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-medium max-w-2xl mx-auto">
          Busque por leis, decretos ou artigos específicos. Obtenha o texto oficial e a interpretação sênior.
        </p>
      </div>

      {/* Input e Filtros Rápidos */}
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl relative">
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type="text" 
              placeholder="Ex: Artigo 5 CF, Art 186 Código Civil, Lei 14133..."
              className="flex-1 px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-[2rem] border-2 border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-black text-slate-800 dark:text-slate-100 shadow-inner text-lg"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button 
              onClick={() => handleSearch()}
              disabled={isLoading || !query.trim()}
              className={`
                px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-xl
                ${isLoading ? 'bg-slate-100 text-slate-400' : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'}
              `}
            >
              {isLoading ? 'Consultando...' : 'Buscar Norma'}
              {!isLoading && <SparklesIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {fastNorms.map((norm, idx) => (
            <button 
              key={idx}
              onClick={() => { setQuery(norm.label); handleSearch(norm.search); }}
              className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest hover:border-red-500 hover:text-red-500 transition-all shadow-sm"
            >
              {norm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loader */}
      {isLoading && (
        <div className="py-24 text-center space-y-6">
           <div className="w-20 h-20 border-8 border-slate-50 dark:border-slate-800 border-t-red-600 rounded-full animate-spin mx-auto shadow-sm"></div>
           <p className="text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.3em] animate-pulse">Acessando Bases Legais e Interpretando...</p>
        </div>
      )}

      {/* Resultados */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
          {/* Texto Oficial */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col">
             <div className="p-8 bg-slate-900 dark:bg-black text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <BookIcon className="w-6 h-6 text-red-400" />
                   <h3 className="text-base font-black uppercase tracking-tight">Texto Oficial da Norma</h3>
                </div>
                <div className="bg-emerald-500 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest">
                   Vigente
                </div>
             </div>
             <div className="p-12 prose prose-red dark:prose-invert max-w-none">
                <div className="text-xl font-medium text-slate-800 dark:text-slate-200 leading-relaxed italic border-l-4 border-red-500 pl-8 bg-slate-50 dark:bg-slate-800/50 p-8 rounded-r-[2rem]">
                  {result.officialText}
                </div>
             </div>
             <div className="p-8 border-t border-slate-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest italic">Fonte: Presidência da República / Grounding Advsenior ia</span>
                <button 
                  onClick={() => { navigator.clipboard.writeText(result.officialText); alert("Texto copiado!"); }}
                  className="px-6 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
                >
                  Copiar Texto
                </button>
             </div>
          </div>

          {/* Interpretação e Fontes */}
          <div className="space-y-8">
            <div className="bg-gradient-to-br from-red-600 to-red-800 text-white p-10 rounded-[3rem] shadow-2xl space-y-8">
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                    <SparklesIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black uppercase tracking-tight leading-tight">Interpretação Sênior</h4>
                    <p className="text-red-200 text-[9px] font-black uppercase tracking-widest">IA Jurídica Avançada</p>
                  </div>
               </div>
               
               <p className="text-sm font-bold leading-relaxed opacity-90">
                 {result.interpretation}
               </p>

               <div className="pt-6 border-t border-white/20">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-red-100">Fontes Oficiais Consultadas</p>
                  <div className="space-y-3">
                    {result.sources.slice(0, 3).map((source, sidx) => (
                      <a 
                        key={sidx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group"
                      >
                         <span className="text-[10px] font-black uppercase truncate pr-4">{source.title}</span>
                         <GlobeIcon className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100" />
                      </a>
                    ))}
                  </div>
               </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl">
               <h5 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Ações Rápidas</h5>
               <button 
                 onClick={() => { /* Navegar para criar petição com este contexto */ }}
                 className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
               >
                 Usar como Fundamentação <CheckIcon className="w-4 h-4" />
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegislationSearch;
