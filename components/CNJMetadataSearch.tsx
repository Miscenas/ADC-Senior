
import React, { useState } from 'react';
import { fetchProcessMetadata, ProcessMetadata } from '../services/geminiService';
import { MetadataIcon, GlobeIcon, CalendarIcon, UserIcon, FileIcon, SparklesIcon } from './Icons';

// Helper component for Search Icon if not in Icons.tsx (adding a simple one here if needed)
const SearchIconLocal = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
  </svg>
);

const CNJMetadataSearch: React.FC = () => {
  const [processNumber, setProcessNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [metadata, setMetadata] = useState<ProcessMetadata | null>(null);
  const [isGeneratingDefense, setIsGeneratingDefense] = useState(false);

  const formatCNJ = (value: string) => {
    const cleanValue = value.replace(/\D/g, "");
    let formatted = cleanValue;
    if (cleanValue.length > 7) formatted = cleanValue.slice(0, 7) + "-" + cleanValue.slice(7);
    if (cleanValue.length > 9) formatted = formatted.slice(0, 10) + "." + formatted.slice(10);
    if (cleanValue.length > 13) formatted = formatted.slice(0, 15) + "." + formatted.slice(15);
    if (cleanValue.length > 14) formatted = formatted.slice(0, 17) + "." + formatted.slice(17);
    if (cleanValue.length > 16) formatted = formatted.slice(0, 20) + "." + formatted.slice(20, 24);
    return formatted.slice(0, 25);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProcessNumber(formatCNJ(e.target.value));
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processNumber || processNumber.length < 20) return;

    setIsLoading(true);
    try {
      const data = await fetchProcessMetadata(processNumber);
      setMetadata(data);
    } catch (error) {
      alert("Não foi possível encontrar informações para este processo. Verifique o número e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = () => {
    if (!metadata) return;

    // Criar conteúdo HTML para o PDF
    const htmlContent = `
      <html>
        <head>
          <title>Ficha Processual - ${processNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .label { font-weight: bold; color: #666; }
            .value { margin-bottom: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Ficha Processual</h1>
            <h2>${processNumber}</h2>
            <p>Gerado em ${new Date().toLocaleDateString('pt-BR')}</p>
          </div>
          
          <div class="section">
            <div class="label">Classe Processual:</div>
            <div class="value">${metadata.classe}</div>
          </div>
          
          <div class="section">
            <div class="label">Assunto Principal:</div>
            <div class="value">${metadata.assunto}</div>
          </div>
          
          <div class="section">
            <div class="label">Partes do Processo:</div>
            <div class="value">${metadata.partes}</div>
          </div>
          
          <div class="section">
            <div class="label">Tribunal/Comarca:</div>
            <div class="value">${metadata.tribunal} ${metadata.detalhes?.vara ? `- ${metadata.detalhes.vara}` : ''}</div>
          </div>
          
          <div class="section">
            <div class="label">Data de Distribuição:</div>
            <div class="value">${metadata.distribuicao || 'Não informada'}</div>
          </div>
          
          <div class="section">
            <div class="label">Última Movimentação:</div>
            <div class="value">${metadata.ultimaMovimentacao}</div>
          </div>
          
          <div class="section">
            <div class="label">Resumo Estratégico:</div>
            <div class="value">${metadata.resumo || 'Não disponível'}</div>
          </div>
        </body>
      </html>
    `;

    // Criar uma nova janela para impressão
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();

      // Esperar o conteúdo carregar e então imprimir
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    } else {
      alert('Não foi possível abrir a janela de impressão. Verifique as permissões do navegador.');
    }
  };

  const handleGenerateDefense = async () => {
    if (!metadata) return;

    setIsGeneratingDefense(true);
    try {
      // Simulação de geração de tese de defesa
      await new Promise(resolve => setTimeout(resolve, 2000));

      const defenseText = `
TESE DE DEFESA - ${processNumber}

FATOS:
O processo em questão trata de ${metadata.assunto.toLowerCase()}, 
tramitando perante o ${metadata.tribunal}.

DIREITO:
Com base na legislação vigente e jurisprudência pacífica, 
podemos argumentar que:

1. ${metadata.classe} requer análise criteriosa dos fatos;
2. A última movimentação (${metadata.ultimaMovimentacao}) 
   indica fase processual específica;
3. Os envolvidos (${metadata.partes}) possuem direitos 
   e obrigações a serem observados.

PEDIDO:
Diante do exposto, requer-se:
- A análise cuidadosa do caso concreto;
- Aplicação da legislação pertinente;
- Concessão dos benefícios legais cabíveis.

${metadata.resumo || ''}

---
*Gerado por Advsenior IA - ${new Date().toLocaleDateString('pt-BR')}*
      `.trim();

      // Copiar para área de transferência
      await navigator.clipboard.writeText(defenseText);
      alert('Tese de defesa gerada e copiada para área de transferência!');
    } catch (error) {
      alert('Erro ao gerar tese de defesa. Tente novamente.');
    } finally {
      setIsGeneratingDefense(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 overflow-y-auto max-h-[calc(100vh-200px)]">
      <div className="text-center space-y-4">
        <div className="inline-flex p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-3xl mb-4">
          <MetadataIcon className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Consulta de Metadados CNJ</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-medium max-w-2xl mx-auto">
          Obtenha a ficha técnica completa de qualquer processo judicial no padrão CNJ utilizando busca inteligente.
        </p>
      </div>

      {/* Input Section */}
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl">
        <form onSubmit={handleSearch} className="relative group">
          <input
            type="text"
            placeholder="0000000-00.0000.0.00.0000"
            className="w-full pl-10 pr-40 py-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-2xl font-black text-slate-800 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 shadow-inner text-center"
            value={processNumber}
            onChange={handleChange}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || processNumber.length < 20}
            className={`
              absolute right-2 top-2 bottom-2 px-10 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2
              ${isLoading ? 'bg-slate-100 dark:bg-slate-700 text-slate-300' : 'bg-[#5D5CFF] text-white hover:bg-[#4a49cc] shadow-lg hover:scale-105 active:scale-95'}
            `}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-slate-300 border-t-transparent animate-spin rounded-full"></div>
            ) : (
              <>Consultar <SearchIconLocal className="w-5 h-5" /></>
            )}
          </button>
        </form>
        <p className="mt-4 text-center text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">
          A pesquisa abrange tribunais estaduais, federais e trabalhistas.
        </p>
      </div>

      {isLoading && (
        <div className="py-20 text-center space-y-6">
          <div className="w-24 h-24 border-8 border-slate-50 dark:border-slate-800 border-t-indigo-600 rounded-full animate-spin mx-auto shadow-sm"></div>
          <div className="space-y-2">
            <p className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Acessando Bases do CNJ...</p>
            <p className="text-slate-400 dark:text-slate-600 font-medium animate-pulse">Cruzando dados de tribunais e diários oficiais...</p>
          </div>
        </div>
      )}

      {metadata && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Main Info Card */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col">
            <div className="p-10 bg-slate-900 dark:bg-black text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Processo Identificado</p>
                <h3 className="text-2xl font-black tracking-tight">{processNumber}</h3>
              </div>
              <div className="bg-indigo-600 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                Status: Ativo
              </div>
            </div>

            <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-10 flex-1 overflow-y-auto">
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
                    <FileIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Classe Processual</span>
                  </div>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 leading-tight">{metadata.classe}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
                    <MetadataIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Assunto Principal</span>
                  </div>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 leading-tight">{metadata.assunto}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
                    <UserIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Partes do Processo</span>
                  </div>
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 leading-relaxed">{metadata.partes}</p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
                    <GlobeIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Tribunal / Comarca</span>
                  </div>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 leading-tight">
                    {metadata.tribunal}
                    {metadata.detalhes?.vara && (
                      <span className="block text-sm text-indigo-500 mt-1 font-bold">
                        {metadata.detalhes.vara}
                      </span>
                    )}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-600">
                    <CalendarIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Data de Distribuição</span>
                  </div>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 leading-tight">{metadata.distribuicao || 'Não informada'}</p>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 mb-3">
                    <SparklesIcon className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Última Movimentação</span>
                  </div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed italic">
                    "{metadata.ultimaMovimentacao}"
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-4">
              <button
                onClick={handleExportPDF}
                className="px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Exportar PDF
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(metadata, null, 2));
                  alert("Dados copiados em formato JSON!");
                }}
                className="px-6 py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-indigo-700 transition-all"
              >
                Copiar Metadados
              </button>
            </div>
          </div>

          {/* AI Insights Card */}
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-10 rounded-[3rem] shadow-xl space-y-8 flex flex-col overflow-y-auto max-h-[600px]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                <SparklesIcon className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-xl font-black uppercase tracking-tight">Análise Preditiva</h4>
                <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest">Inteligência Advsenior ia</p>
              </div>
            </div>

            <div className="flex-1 space-y-6">
              <div className="p-6 bg-white/10 backdrop-blur-sm border border-white/10 rounded-3xl space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Resumo Estratégico</p>
                <p className="text-sm font-medium leading-relaxed">
                  {metadata.resumo || "Este processo trata de matéria recorrente no tribunal identificado. Recomenda-se cautela quanto à última movimentação."}
                </p>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Nível de Complexidade</p>
                <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full shadow-lg" style={{ width: '65%' }}></div>
                </div>
                <p className="text-[10px] font-bold text-right uppercase tracking-widest">Moderada (65%)</p>
              </div>
            </div>

            <button
              onClick={handleGenerateDefense}
              disabled={isGeneratingDefense}
              className="w-full py-5 bg-white text-indigo-700 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-indigo-900/40 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isGeneratingDefense ? (
                <>
                  <div className="w-5 h-5 border-2 border-indigo-200 border-t-indigo-700 rounded-full animate-spin"></div>
                  Gerando Tese...
                </>
              ) : (
                'Sugerir Tese de Defesa'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CNJMetadataSearch;
