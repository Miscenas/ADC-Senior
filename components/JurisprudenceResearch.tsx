import React, { useState } from 'react';
import { searchJurisprudence, JurisprudenceResult } from '../services/geminiService';
import { SparklesIcon, SendIcon, BookIcon, GlobeIcon } from './Icons';

const JurisprudenceResearch: React.FC = () => {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<JurisprudenceResult | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setResult(null);
    try {
      const data = await searchJurisprudence(query);
      setResult(data);
    } catch (error) {
      alert("Erro ao realizar pesquisa. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20 overflow-y-auto custom-scrollbar px-2">
      <div className="text-center space-y-4 pt-4">
        <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Pesquisa de Jurisprudência</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-medium max-w-2xl mx-auto">
          Encontre os entendimentos mais recentes dos tribunais (STF, STJ, TJs) com auxílio de inteligência artificial em tempo real.
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl max-w-4xl mx-auto shrink-0">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Ex: Dano moral em atraso de voo internacional entendimento STJ..."
              className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-800 rounded-[2rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-medium text-slate-800 dark:text-slate-100 shadow-inner"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={isLoading || !query.trim()}
              className={`
                absolute right-2 top-2 bottom-2 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2
                ${isLoading ? 'bg-slate-100 dark:bg-slate-700 text-slate-300' : 'bg-[#5D5CFF] text-white hover:bg-[#4a49cc] shadow-lg'}
              `}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent animate-spin rounded-full"></div>
              ) : (
                <>Pesquisar <SparklesIcon className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results */}
      {isLoading && (
        <div className="py-20 text-center space-y-6">
          <div className="w-20 h-20 border-4 border-indigo-100 dark:border-indigo-900 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.2em] animate-pulse">Consultando Tribunais e Doutrinas...</p>
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start pb-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-lg space-y-8">
              <div className="flex items-center gap-3 pb-6 border-b border-slate-50 dark:border-slate-800">
                <BookIcon className="w-6 h-6 text-indigo-500" />
                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">Parecer da Pesquisa</h3>
              </div>
              
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <div className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg whitespace-pre-wrap">
                  {result.content}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-50 dark:border-slate-800 flex justify-end">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(result.content);
                    alert("Copiado para a área de transferência!");
                  }}
                  className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                >
                  Copiar Entendimento
                </button>
              </div>
            </div>
          </div>

          {/* Sources Sidebar */}
          <div className="space-y-6">
            <div className="bg-slate-900 dark:bg-slate-900 text-white p-8 rounded-[3rem] shadow-xl border border-slate-800">
              <div className="flex items-center gap-3 mb-8">
                <GlobeIcon className="w-6 h-6 text-indigo-400" />
                <h3 className="text-base font-black uppercase tracking-widest">Fontes Grounding</h3>
              </div>
              
              <div className="space-y-4">
                {result.sources.length > 0 ? result.sources.map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
                  >
                    <p className="text-xs font-bold text-indigo-300 mb-2 truncate uppercase tracking-tighter">{source.title}</p>
                    <p className="text-[10px] text-slate-400 truncate opacity-60 group-hover:opacity-100 transition-opacity">{source.uri}</p>
                  </a>
                )) : (
                  <p className="text-slate-500 text-xs italic">Nenhuma fonte direta encontrada.</p>
                )}
              </div>

              <div className="mt-8 p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                <p className="text-[10px] font-medium text-indigo-300 leading-relaxed">
                  Os resultados são obtidos através de pesquisa em tempo real. Verifique sempre a fonte oficial antes de protocolar.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JurisprudenceResearch;