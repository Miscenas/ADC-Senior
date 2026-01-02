
import { GoogleGenAI } from "@google/genai";
import React, { useState, useRef, useEffect } from 'react';
import { PetitionFormData, AIHistoryItem } from '../types';
import { editWithAI, searchJurisprudence, JurisprudenceResult } from '../services/geminiService';
import {
  XIcon, SparklesIcon, SendIcon, MicIcon, PrinterIcon,
  BookIcon, GlobeIcon, PlusIcon, SearchIcon, FileIcon,
  CheckIcon, PenNibIcon, WordIcon, AlignLeftIcon,
  AlignCenterIcon, AlignRightIcon, AlignJustifyIcon
} from './Icons';

interface EditorProps {
  petition: PetitionFormData;
  onSave: (text: string) => void;
  onClose: () => void;
}

const Editor: React.FC<EditorProps> = ({ petition, onSave, onClose }) => {
  const [prompt, setPrompt] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<AIHistoryItem[]>([]);
  const [fontSize, setFontSize] = useState("12pt");
  const [jurisQuery, setJurisQuery] = useState("");
  const [isSearchingJuris, setIsSearchingJuris] = useState(false);
  const [jurisResults, setJurisResults] = useState<JurisprudenceResult | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const [selectedRange, setSelectedRange] = useState<Range | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const hasUploadedFiles = petition.uploadedFiles && petition.uploadedFiles.length > 0;
  const hasReferenceContent = !!petition.referenceContent;
  const showSupportDocs = hasUploadedFiles || hasReferenceContent;

  useEffect(() => {
    if (editorRef.current) {
      if (petition.generatedContent && petition.generatedContent.trim().length > 0) {
        editorRef.current.innerHTML = petition.generatedContent;
      } else {
        // Fallback robusto para garantir que o editor nunca fique em branco
        editorRef.current.innerHTML = `
          <h1 style="text-align: center; text-transform: uppercase; margin-bottom: 2em;">${petition.actionType || 'PETIÇÃO INICIAL'}</h1>
          <p><b>EXCELENTÍSSIMO SENHOR DOUTOR JUIZ DE DIREITO DA VARA CÍVEL DA COMARCA DE ${petition.court?.toUpperCase() || '...'}.</b></p>
          <p><br></p>
          <p><b>${petition.activeParties?.[0]?.name?.toUpperCase() || 'AUTOR'}</b>, já qualificado nos autos, vem à presença de Vossa Excelência...</p>
          <p><br></p>
          <h3>DOS FATOS</h3>
          <p>${petition.facts || 'Relato dos fatos não informado.'}</p>
          <p><br></p>
          <h3>DOS PEDIDOS</h3>
          <p>${petition.requests || 'Pedidos não informados.'}</p>
        `;
      }
    }
  }, [petition]);

  const toggleDictation = () => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Seu navegador não suporta ditado por voz.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
      }
      if (finalTranscript) setPrompt(prev => (prev + " " + finalTranscript).trim());
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognition.start();
    recognitionRef.current = recognition;
  };

  const markSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0);
      setSelectedRange(range);
      const text = range.toString();
      // Adicionamos um indicador visual no prompt, mas o que importa é o selectedRange
      setPrompt(prev => `[Revisar este trecho]: ${prev}`.trim());

      // Feedback visual (opcional: destacar a seleção momentaneamente seria complexo sem sujar o HTML, 
      // então confiamos que o usuário viu o que selecionou)
    } else {
      alert("Selecione um trecho do texto no editor para marcar e pedir uma alteração específica.");
    }
  };

  const applyFormatting = (command: string, value?: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, value);
  };

  const applyFontSize = (size: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    setFontSize(size);
    document.execCommand('styleWithCSS', false, "true");
    document.execCommand('fontSize', false, '7');
    const fontElements = editorRef.current.querySelectorAll('font, span');
    fontElements.forEach((el) => {
      const element = el as HTMLElement;
      if (element.getAttribute('size') === '7' || element.style.fontSize === 'xxx-large') {
        element.removeAttribute('size');
        element.style.fontSize = size;
      }
    });
  };

  const handleJurisSearch = async () => {
    if (!jurisQuery.trim()) return;
    setIsSearchingJuris(true);
    try {
      const data = await searchJurisprudence(jurisQuery);
      setJurisResults(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearchingJuris(false);
    }
  };

  const handleAISuggestion = async () => {
    if (!prompt.trim() || !editorRef.current) return;

    setIsProcessing(true);
    try {
      let textToContext = "";
      let isPartialEdit = false;

      // Se houver uma seleção salva, usamos ela
      if (selectedRange && !selectedRange.collapsed) {
        // Hack: Verifica se o range ainda é válido dentro do editor
        if (editorRef.current.contains(selectedRange.commonAncestorContainer)) {
          const container = document.createElement("div");
          container.appendChild(selectedRange.cloneContents());
          textToContext = container.innerHTML || container.textContent || "";
          isPartialEdit = true;
        } else {
          // Seleção perdida ou inválida, fallback pro texto todo
          textToContext = editorRef.current.innerHTML;
        }
      } else {
        textToContext = editorRef.current.innerHTML;
      }

      // Se o texto for muito curto ou vazio
      if (!textToContext.trim()) {
        textToContext = editorRef.current.innerHTML;
        isPartialEdit = false;
      }

      console.log(isPartialEdit ? "🤖 Editando trecho..." : "🤖 Editando documento inteiro...");

      const result = await editWithAI(textToContext, prompt);

      if (editorRef.current) {
        editorRef.current.focus();

        if (isPartialEdit && selectedRange) {
          // Restaura a seleção para aplicar a substituição
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(selectedRange);

          // Executa substituição segura
          document.execCommand('insertHTML', false, result);

          // Limpa range após uso
          setSelectedRange(null);
        } else {
          // Substituição Total
          editorRef.current.innerHTML = result;
        }
      }

      setHistory([{ prompt, timestamp: Date.now() }, ...history]);
      setPrompt("");
    } catch (err) {
      console.error(err);
      alert("Erro ao processar com IA.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintAction = () => {
    if (!editorRef.current) return;
    const currentContent = editorRef.current.innerHTML;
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
        <body>${currentContent}</body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.onload = () => { printWindow.print(); printWindow.close(); };
  };

  const handleDownloadWord = () => {
    if (!editorRef.current) return;
    const content = editorRef.current.innerHTML;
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
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-200 dark:bg-slate-950 overflow-hidden">
      {/* BARRA SUPERIOR FIXA */}
      <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-300 dark:border-slate-800 px-8 flex items-center justify-between shrink-0 z-[60] shadow-sm no-print">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 transition-colors"><XIcon className="w-6 h-6" /></button>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>
          <div>
            <h1 className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] leading-none mb-1.5">Área de Redação Sênior</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate max-w-[200px]">{petition.actionType || "Petição em Elaboração"}</p>
          </div>
        </div>

        {/* Toolbar Central de Formatação */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
          <select value={fontSize} onChange={(e) => applyFontSize(e.target.value)} className="bg-transparent border-none text-[11px] font-black px-3 outline-none cursor-pointer text-slate-900 dark:text-slate-200 uppercase tracking-widest">
            {["10pt", "11pt", "12pt", "14pt", "16pt", "18pt", "20pt"].map(s => <option key={s} value={s}>{s.replace('pt', '')}</option>)}
          </select>
          <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-2"></div>

          <div className="flex items-center gap-0.5">
            <button onClick={() => applyFormatting('bold')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl font-black text-sm text-slate-900 dark:text-slate-200 transition-all border border-transparent hover:border-slate-200">B</button>
            <button onClick={() => applyFormatting('italic')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl italic font-serif text-sm text-slate-900 dark:text-slate-200 transition-all border border-transparent hover:border-slate-200">I</button>
            <button onClick={() => applyFormatting('underline')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl underline text-sm text-slate-900 dark:text-slate-200 transition-all border border-transparent hover:border-slate-200">U</button>
          </div>

          <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-2"></div>

          <div className="flex items-center gap-0.5">
            <button onClick={() => applyFormatting('justifyLeft')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all border border-transparent hover:border-slate-200">
              <AlignLeftIcon className="w-4 h-4" />
            </button>
            <button onClick={() => applyFormatting('justifyCenter')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all border border-transparent hover:border-slate-200">
              <AlignCenterIcon className="w-4 h-4" />
            </button>
            <button onClick={() => applyFormatting('justifyRight')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all border border-transparent hover:border-slate-200">
              <AlignRightIcon className="w-4 h-4" />
            </button>
            <button onClick={() => applyFormatting('justifyFull')} className="w-9 h-9 hover:bg-white dark:hover:bg-slate-700 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all border border-transparent hover:border-slate-200">
              <AlignJustifyIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleDownloadWord} className="flex items-center gap-2.5 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-all text-[10px] font-black uppercase tracking-widest">
            <WordIcon className="w-5 h-5 text-blue-600" /> Baixar Word
          </button>
          <button onClick={handlePrintAction} className="flex items-center gap-2.5 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400 transition-all text-[10px] font-black uppercase tracking-widest">
            <PrinterIcon className="w-5 h-5" /> Imprimir
          </button>
          <button onClick={() => onSave(editorRef.current?.innerHTML || "")} className="px-8 py-3.5 rounded-xl bg-[#5D5CFF] text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-xl hover:scale-105 active:scale-95 transition-all">Finalizar Peça</button>
        </div>
      </header>

      {/* ÁREA DE TRABALHO PRINCIPAL */}
      <div className="flex-1 flex overflow-hidden">

        {/* SIDEBAR ESQUERDA: FONTES E PESQUISA */}
        <aside className="hidden xl:flex w-[340px] bg-white dark:bg-slate-900 border-r border-slate-300 dark:border-slate-800 flex-col shrink-0 no-print overflow-hidden">

          {/* Seção Documentos de Apoio */}
          {showSupportDocs && (
            <div className="flex-[0.6] flex flex-col overflow-hidden">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-3">
                  <FileIcon className="w-5 h-5 text-indigo-500" />
                  <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-900 dark:text-white">Documentos de Apoio</span>
                </div>
                <p className="text-[9px] font-medium text-slate-400 dark:text-slate-500 leading-relaxed uppercase tracking-widest">
                  Arquivos que dão contexto à IA sobre os fatos e provas deste caso.
                </p>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
                {petition.uploadedFiles && petition.uploadedFiles.length > 0 && petition.uploadedFiles.map((file, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 group hover:border-emerald-400 transition-all cursor-help">
                    <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 shadow-sm transition-colors border border-slate-100 dark:border-slate-800">
                      <FileIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black uppercase truncate text-slate-700 dark:text-slate-200">{file.name}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[8px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Contexto Ativo</span>
                      </div>
                    </div>
                  </div>
                ))}

                {petition.referenceContent && (
                  <div className="p-5 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-800/40 flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <SparklesIcon className="w-4 h-4 text-indigo-500" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-indigo-700 dark:text-indigo-300">Modelo de Estilo Ativo</span>
                    </div>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed italic">
                      A IA está mimetizando o vocabulário e o tom deste documento de referência.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Seção Pesquisa Jurisprudencial */}
          <div className={`${showSupportDocs ? 'flex-[0.4] border-t-2' : 'flex-1'} flex flex-col border-slate-100 dark:border-slate-800 overflow-hidden bg-slate-50/20 dark:bg-slate-900/30`}>
            <div className="p-6 space-y-2">
              <div className="flex items-center gap-3">
                <GlobeIcon className="w-5 h-5 text-blue-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-900 dark:text-white">Pesquisa de Teses</span>
              </div>
              <p className="text-[9px] font-medium text-slate-400 dark:text-slate-500 leading-relaxed uppercase tracking-widest">
                Encontre jurisprudência em tempo real e insira no texto com um clique.
              </p>
            </div>

            <div className="px-5 pb-5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ex: Dano moral atraso voo STJ..."
                  className="w-full bg-white dark:bg-slate-800 p-4 pl-12 rounded-2xl text-[11px] outline-none border-2 border-transparent focus:border-blue-500 font-bold shadow-sm text-slate-900 dark:text-white transition-all"
                  value={jurisQuery}
                  onChange={e => setJurisQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleJurisSearch()}
                />
                <SearchIcon className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 pt-0 custom-scrollbar">
              {isSearchingJuris && (
                <div className="flex flex-col items-center justify-center p-8 gap-3">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent animate-spin rounded-full"></div>
                  <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">Consultando Tribunais...</span>
                </div>
              )}
              {jurisResults && (
                <div className="p-5 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-left-4 shadow-lg space-y-4">
                  <div className="prose prose-sm max-h-40 overflow-y-auto text-[10px] leading-relaxed font-medium italic text-slate-600 dark:text-slate-400 scrollbar-hide">
                    {jurisResults.content}
                  </div>
                  <button onClick={() => { if (editorRef.current) document.execCommand('insertHTML', false, `<p><i>${jurisResults.content}</i></p><p><br></p>`); }} className="w-full py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.15em] hover:bg-blue-700 transition-all shadow-md">Inserir na Petição</button>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* EDITOR CENTRAL COM PÁGINAS INFINITAS */}
        <div className="flex-1 overflow-y-auto editor-workspace custom-scrollbar selection:bg-indigo-100 selection:text-indigo-900">
          <div className="page-container">
            <div
              id="printable-area"
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              className="legal-font"
            />
          </div>
          <div className="h-64 shrink-0"></div>
        </div>

        {/* SIDEBAR DIREITA: IA COPILOT */}
        <aside className="hidden lg:flex w-[340px] bg-white dark:bg-slate-900 border-l border-slate-300 dark:border-slate-800 flex-col shrink-0 no-print overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-3">
              <SparklesIcon className="w-5 h-5 text-indigo-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-900 dark:text-white">Copiloto de Revisão</span>
            </div>
            <p className="text-[9px] font-medium text-slate-400 dark:text-slate-500 leading-relaxed uppercase tracking-widest">
              Instrua a IA para revisar trechos, mudar o tom ou fundamentar melhor.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
            {history.length === 0 && !isProcessing && (
              <div className="space-y-6 pt-2">
                <div className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Exemplos de Comandos:</h4>
                  <ul className="space-y-3">
                    {[
                      "Fundamente com o Código Civil",
                      "Torne o tom mais persuasivo e incisivo",
                      "Corrija a concordância e termos jurídicos",
                      "Adicione pedido de honorários sucumbenciais"
                    ].map((tip, i) => (
                      <li key={i} onClick={() => setPrompt(tip)} className="text-[10px] font-bold text-slate-500 dark:text-slate-400 cursor-pointer hover:text-indigo-600 transition-colors flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-300"></div>
                        "{tip}"
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 bg-indigo-600 text-white rounded-[2rem] shadow-xl space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Seleção Inteligente</p>
                  <p className="text-[10px] font-medium leading-relaxed">
                    Selecione um texto no editor e use o botão de caneta abaixo para aplicar a revisão apenas no trecho marcado.
                  </p>
                </div>
              </div>
            )}

            {history.map((h, i) => (
              <div key={i} className="p-5 bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl text-[10px] font-bold border border-indigo-100 dark:border-indigo-800/50 text-indigo-900 dark:text-indigo-200 animate-in fade-in slide-in-from-right-4">
                <div className="flex items-center gap-2 mb-2 opacity-60">
                  <CheckIcon className="w-3 h-3" />
                  <span className="uppercase tracking-widest">Ajuste Realizado</span>
                </div>
                {h.prompt}
              </div>
            ))}

            {isProcessing && (
              <div className="flex flex-col items-center justify-center p-10 gap-4">
                <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent animate-spin rounded-full"></div>
                <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest animate-pulse">Processando Revisão Sênior...</span>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            {/* AI Action Toolbar */}
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={toggleDictation}
                title="Ditar instrução por voz"
                className={`p-3 rounded-xl border transition-all ${isRecording ? 'bg-red-500 text-white border-red-600 animate-pulse' : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:text-indigo-600 shadow-sm'}`}
              >
                <MicIcon className="w-5 h-5" />
              </button>
              <button
                onClick={markSelection}
                title="Editar apenas o trecho selecionado no texto"
                className="p-3 bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl hover:text-indigo-600 transition-all shadow-sm flex items-center gap-2"
              >
                <PenNibIcon className="w-5 h-5" />
                <span className="text-[9px] font-black uppercase tracking-widest hidden sm:inline">Trecho</span>
              </button>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
              <span className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest ml-auto">Pronto para Revisão</span>
            </div>

            <div className="relative group">
              <textarea
                className="w-full bg-white dark:bg-slate-800 p-6 pr-16 rounded-[2rem] text-[11px] outline-none resize-none h-32 font-bold border-2 border-transparent focus:border-indigo-500 shadow-xl transition-all text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 leading-relaxed"
                placeholder="Ex: Refaça os pedidos de danos morais detalhando os fundamentos..."
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleAISuggestion())}
              />
              <button
                onClick={handleAISuggestion}
                disabled={isProcessing || !prompt.trim()}
                className={`absolute right-4 bottom-4 w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isProcessing || !prompt.trim() ? 'bg-slate-100 text-slate-300' : 'bg-indigo-600 text-white hover:scale-110 shadow-lg shadow-indigo-500/20'}`}
              >
                <SendIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Editor;
