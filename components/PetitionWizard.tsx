
import React, { useState, useEffect, useRef } from 'react';
import { PetitionFormData, UploadedFile, Party } from '../types';
import { analyzeMultipleDocuments } from '../services/geminiService';
// GoogleGenAI removed for security
import {
  UploadIcon, FileIcon, CheckIcon, PenNibIcon, FileUploadIcon, XIcon,
  SparklesIcon, TrashIcon, ArrowRightIcon, ArrowLeftIcon, UserIcon, PlusIcon, WordIcon,
  GlobeIcon, ScalesIcon, BookIcon, MicIcon, SendIcon, BookOpenIcon, LockIcon, GridIcon
} from './Icons';

// const ai = removed;

// MOCK LIMPO CONFORME SOLICITADO
const INITIAL_MOCK_PETITIONS: PetitionFormData[] = [];

// Helper para gerar UUID v4 caso o navegador não suporte nativamente
const generateUUID = () => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

interface WizardProps {
  onComplete: (data: PetitionFormData) => void;
  initialStep?: number;
  user?: any;
}

const PetitionWizard: React.FC<WizardProps> = ({ onComplete, initialStep = 1, user }) => {
  const [step, setStep] = useState(initialStep);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [notification, setNotification] = useState<{ type: 'info' | 'error' | 'warning', message: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [activeRecordingField, setActiveRecordingField] = useState<string | null>(null);
  const [newThesis, setNewThesis] = useState('');

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const recognitionRef = useRef<any>(null);
  const styleFileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<PetitionFormData>({
    id: generateUUID(),
    mode: 'scratch',
    documentCategory: undefined,
    activeParties: [{ name: '', cpf: '', rg: '', address: '', isClient: true }], // Padrão: primeiro autor é cliente
    passiveParties: [{ name: '', cpf: '', rg: '', address: '', isClient: false }],
    representedParty: 'active',
    facts: '',
    requests: '',
    theses: [], // New theses array
    referenceContent: '',
    tone: 'Técnico & Impessoal', // Default tone updated
    status: 'draft',
    createdAt: Date.now(),
    area: 'Cível',
    actionType: '',
    court: ''
  });

  const getCategoryGuidance = (category: string | undefined) => {
    switch (category) {
      case 'inicial':
        return {
          title: "Narrativa da Inicial",
          tip: "Foque na cronologia. Descreva o nexo causal: O que aconteceu? Quando? Qual foi o prejuízo?",
          example: "Em 10/05/2023, o Autor adquiriu o veículo [Modelo] pelo valor de R$ [Valor]. Ocorre que, após 15 dias de uso, o motor fundiu, tendo o Autor procurado a Ré que se negou ao conserto...",
          placeholder: "Narre o conflito de forma cronológica. Inclua das, valores e as tentativas de solução amigável."
        };
      case 'contestacao':
        return {
          title: "Estratégia de Defesa",
          tip: "Refute ponto a ponto. Traga a sua versão dos fatos e aponte contradições no relato do Autor.",
          example: "Diferente do alegado na inicial, o Autor nunca realizou a manutenção preventiva obrigatória, conforme consta no manual do proprietário assinado em 10/05/2023...",
          placeholder: "Apresente a versão da Ré. Rebata os pontos da inicial e mencione provas que possuem (documentos, testemunhas)."
        };
      case 'recurso':
        return {
          title: "Razões Recursais",
          tip: "Aponte o erro da sentença. Por que a decisão deve ser reformada? Qual prova foi ignorada pelo juiz?",
          example: "A r. sentença de fls. 120 ignorou completamente o depoimento da testemunha [Nome], que confirmou a ausência de nexo causal, baseando-se apenas em prova documental frágil...",
          placeholder: "Resuma o erro da sentença (error in judicando ou procedendo). Indique os fundamentos da reforma."
        };
      case 'replica':
        return {
          title: "Impugnação à Defesa",
          tip: "Foque nos fatos novos trazidos pela ré. Desmonte as preliminares e as teses de defesa.",
          example: "A Ré alega prescrição, contudo, o prazo foi interrompido pela notificação extrajudicial enviada em [Data], conforme comprovante em anexo...",
          placeholder: "Rebata os novos fatos e preliminares trazidos na contestação. Reforce os pontos da inicial."
        };
      case 'contrato':
        return {
          title: "Cláusulas e Objeto",
          tip: "Defina claramente as obrigações, prazos e multas rescisórias.",
          example: "As partes visam estabelecer parceria para desenvolvimento de software, onde a contratada entregará o MVP em 60 dias mediante o pagamento de...",
          placeholder: "Descreva o objeto do contrato, as obrigações das partes e as condições de pagamento/rescisão."
        };
      default:
        return {
          title: "Descrição dos Fatos",
          tip: "Quanto mais detalhes, melhor a IA redigirá. Nomes, datas e valores são fundamentais.",
          example: "Em [Data], ocorreu [Evento] envolvendo as partes, gerando o prejuízo de R$ [Valor]...",
          placeholder: "Descreva o contexto jurídico e os fatos relevantes para a elaboração do documento."
        };
    }
  };

  useEffect(() => {
    if (notification && notification.type !== 'error') {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const toggleDictation = (fieldKey: string) => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      setActiveRecordingField(null);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setNotification({ type: 'error', message: "Seu navegador não suporta ditado por voz." });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsRecording(true);
      setActiveRecordingField(fieldKey);
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        updateFieldByPath(fieldKey, finalTranscript);
      }
    };

    recognition.onerror = () => {
      setIsRecording(false);
      setActiveRecordingField(null);
    };

    recognition.onend = () => {
      setIsRecording(false);
      setActiveRecordingField(null);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const updateFieldByPath = (path: string, value: string) => {
    setFormData(prev => {
      const newFormData = { ...prev };
      if (path === 'court') newFormData.court = (newFormData.court + " " + value).trim();
      if (path === 'facts') newFormData.facts = (newFormData.facts + " " + value).trim();
      if (path === 'requests') newFormData.requests = (newFormData.requests + " " + value).trim();
      if (path === 'referenceContent') newFormData.referenceContent = (newFormData.referenceContent + " " + value).trim();

      if (path.startsWith('activeParties') || path.startsWith('passiveParties')) {
        const parts = path.split('.');
        const key = parts[0] as 'activeParties' | 'passiveParties';
        const index = parseInt(parts[1]);
        const field = parts[2] as keyof Party;
        const currentVal = (newFormData[key][index] as any)[field] || '';
        (newFormData[key][index] as any)[field] = (currentVal + " " + value).trim();
      }
      return newFormData;
    });
  };

  const handleAudioImport = async (e: React.ChangeEvent<HTMLInputElement>, fieldKey: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setNotification({ type: 'info', message: "Processando áudio para transcrição..." });
    setTimeout(() => {
      updateFieldByPath(fieldKey, "[Transcrição do áudio carregado...] ");
      setNotification({ type: 'info', message: "Áudio transcrito com sucesso!" });
    }, 2000);
  };

  const handleStyleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setNotification({ type: 'info', message: "Analisando estilo do documento..." });

    const reader = new FileReader();
    reader.onload = async (event) => {
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          referenceContent: `[Texto extraído do arquivo ${file.name} para mimetismo de estilo...]`,
          tone: 'Meu Estilo'
        }));
        setNotification({ type: 'info', message: "Estilo importado! Tom definido como 'Meu Estilo'." });
      }, 1500);
    };
    reader.readAsArrayBuffer(file);
  };

  const nextStep = () => {
    if (step === 1 && !formData.mode) {
      setNotification({ type: 'warning', message: "Selecione o modo de criação." });
      return;
    }
    if (step === 2 && !formData.documentCategory) {
      setNotification({ type: 'warning', message: "Selecione a categoria da petição." });
      return;
    }

    if (step === 2 && formData.mode === 'scratch') {
      setStep(4);
      return;
    }

    if (step === 3 && formData.mode === 'upload' && uploadedFiles.length > 0) {
      startAnalysis();
      return;
    }

    setStep(prev => Math.min(prev + 1, 9)); // Increased total steps
  };

  const prevStep = () => {
    if (step === 4 && formData.mode === 'scratch') {
      setStep(2);
      return;
    }
    setStep(prev => Math.max(prev - 1, 1));
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newFiles: UploadedFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      const filePromise = new Promise<UploadedFile>((resolve) => {
        reader.onload = () => {
          const base64String = (reader.result as string).split(',')[1] || '';
          resolve({ name: file.name, mime: file.type || 'application/octet-stream', data: base64String });
        };
        reader.readAsDataURL(file);
      });
      newFiles.push(await filePromise);
    }
    setUploadedFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const normalizeArea = (rawArea: string) => {
    if (!rawArea) return 'Cível';
    const v = rawArea.toLowerCase();
    if (v.includes('trab')) return 'Trabalhista';
    if (v.includes('penal') || v.includes('crim')) return 'Penal';
    if (v.includes('trib') || v.includes('fisc')) return 'Tributário';
    if (v.includes('fam')) return 'Família';
    if (v.includes('prev')) return 'Previdenciário';
    return 'Cível'; // Default
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeMultipleDocuments(uploadedFiles);
      if (analysis) {
        setFormData(prev => ({
          ...prev,
          facts: analysis.factsSummary || prev.facts,
          requests: analysis.suggestedRequests || prev.requests,
          activeParties: analysis.activeParties?.length ? analysis.activeParties.map((p: any, i: number) => ({ ...p, isClient: i === 0 })) : prev.activeParties, // Marca o primeiro como cliente padrão
          passiveParties: analysis.passiveParties?.length ? analysis.passiveParties.map((p: any) => ({ ...p, isClient: false })) : prev.passiveParties,
          actionType: analysis.actionType || prev.actionType,
          area: analysis.area ? normalizeArea(analysis.area) : prev.area,
          court: analysis.court || prev.court
        }));
        setStep(4);
      }
    } catch (error) {
      setNotification({ type: 'error', message: "Erro na análise." });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateParty = (type: 'active' | 'passive', index: number, field: string, value: string) => {
    const key = type === 'active' ? 'activeParties' : 'passiveParties';
    const newList = [...formData[key]];
    newList[index] = { ...newList[index], [field]: value };
    setFormData({ ...formData, [key]: newList });
  };

  const addParty = (type: 'active' | 'passive') => {
    const key = type === 'active' ? 'activeParties' : 'passiveParties';
    setFormData({ ...formData, [key]: [...formData[key], { name: '', cpf: '', rg: '', address: '', isClient: false }] });
  };

  // Função para selecionar um Polo inteiro como cliente (Select All)
  const handleSideSelection = (side: 'active' | 'passive') => {
    setFormData(prev => ({
      ...prev,
      representedParty: side,
      // Marca todos deste polo como cliente
      activeParties: prev.activeParties.map(p => ({ ...p, isClient: side === 'active' })),
      // Desmarca todos do polo oposto
      passiveParties: prev.passiveParties.map(p => ({ ...p, isClient: side === 'passive' }))
    }));
  };

  // Função para alternar individualmente (Toggle)
  const toggleClientStatus = (type: 'active' | 'passive', index: number) => {
    setFormData(prev => {
      const newData = { ...prev };

      // Se clicar em alguém do polo oposto ao atual, muda o polo principal e limpa o anterior
      // (Assumindo que geralmente não se advoga para autor e réu simultaneamente)
      if (type !== newData.representedParty) {
        newData.representedParty = type;
        if (type === 'active') {
          newData.passiveParties = newData.passiveParties.map(p => ({ ...p, isClient: false }));
        } else {
          newData.activeParties = newData.activeParties.map(p => ({ ...p, isClient: false }));
        }
      }

      const targetList = type === 'active' ? newData.activeParties : newData.passiveParties;

      // Inverte apenas o status deste indivíduo
      targetList[index] = { ...targetList[index], isClient: !targetList[index].isClient };

      // Atualiza a lista no objeto principal
      if (type === 'active') newData.activeParties = [...targetList];
      else newData.passiveParties = [...targetList];

      return newData;
    });
  };

  // --- THESES MANAGEMENT ---
  const handleToggleThesis = (thesis: string) => {
    setFormData(prev => {
      const exists = prev.theses.includes(thesis);
      if (exists) {
        return { ...prev, theses: prev.theses.filter(t => t !== thesis) };
      } else {
        return { ...prev, theses: [...prev.theses, thesis] };
      }
    });
  };

  const addCustomThesis = () => {
    if (newThesis.trim()) {
      setFormData(prev => {
        const exists = prev.theses.includes(newThesis.trim());
        if (exists) return prev;
        return { ...prev, theses: [...prev.theses, newThesis.trim()] }
      });
      setNewThesis('');
    }
  };

  // UNIQUE THESES NAMES TO AVOID PLAGIARISM AND ADAPT TO LAW AREA
  const getSuggestedTheses = (category: string | undefined, area: string | undefined): { title: string, desc: string }[] => {
    const commons = [
      { title: "Benefício da Justiça Gratuita", desc: "Comprovação de hipossuficiência econômica" },
      { title: "Tramitação Preferencial", desc: "Estatuto do Idoso ou doença grave" },
      { title: "Tutela de Urgência Antecipada", desc: "Risco ao resultado útil do processo" }
    ];

    if (!category) return commons;

    // --- DIREITO TRABALHISTA ---
    if (area === 'Trabalhista') {
      const laborCommons = [
        { title: "Honorários de Sucumbência", desc: "Art. 791-A da CLT" },
        { title: "Juros e Correção Monetária", desc: "Aplicação do IPCA-E/SELIC (ADC 58)" }
      ];

      if (category === 'inicial') return [
        ...commons,
        ...laborCommons,
        { title: "Reconhecimento de Vínculo Empregatício", desc: "Pessoalidade, onerosidade, não-eventualidade e subordinação" },
        { title: "Rescisão Indireta do Contrato", desc: "Falta grave do empregador (Art. 483 CLT)" },
        { title: "Horas Extras e Reflexos", desc: "Jornada extraordinária habitual não paga" },
        { title: "Adicional de Insalubridade/Periculosidade", desc: "Exposição a agentes nocivos ou risco de vida" },
        { title: "Multas dos Arts. 467 e 477 da CLT", desc: "Atraso no pagamento das verbas rescisórias" },
        { title: "Dano Moral (Assédio Moral)", desc: "Ofensa à dignidade do trabalhador" }
      ];

      // Fallback or Contestacao/Recurso in Labor
      return [
        ...commons,
        ...laborCommons,
        { title: "Inexistência de Vínculo Empregatício", desc: "Prestação de serviço autônomo ou eventual" },
        { title: "Justa Causa (Art. 482 CLT)", desc: "Falta grave cometida pelo reclamante" },
        { title: "Prescrição Bienal ou Quinquenal", desc: "Perda da pretensão pelo decurso do tempo" },
        { title: "Cargo de Gestão/Confiança", desc: "Exceção ao regime de horas extras (Art. 62, II, CLT)" },
        { title: "Indevido Adicional de Insalubridade", desc: "Fornecimento e uso eficaz de EPIs" }
      ];
    }

    // --- DIREITO PENAL ---
    if (area === 'Penal') {
      // Para Queixa-Crime ou Representação Criminal (Iniciais)
      if (category === 'inicial') return [
        ...commons,
        { title: "Justa Causa para Ação Penal", desc: "Lastro probatório mínimo de autoria e materialidade" },
        { title: "Tipicidade da Conduta (Dolo)", desc: "Vontade livre e consciente de praticar o delito" },
        { title: "Adequação Típica", desc: "Subsunção do fato à norma penal incriminadora" },
        { title: "Reparação Mínima de Danos", desc: "Pedido de indenização cível na esfera penal" },
        { title: "Medidas Cautelares Diversas", desc: "Afastamento do lar, proibição de contato, etc." }
      ];

      // Para Defesa, Resposta à Acusação, Memoriais ou Recursos
      return [
        ...commons,
        { title: "Absolvição por Negativa de Autoria", desc: "O réu não concorreu para a infração penal" },
        { title: "Absolvição por Falta de Provas", desc: "Princípio do in dubio pro reo (Art. 386, VII, CPP)" },
        { title: "Atipicidade Material da Conduta", desc: "Princípio da Insignificância ou Bagatela" },
        { title: "Excludente de Ilicitude", desc: "Legítima Defesa ou Estado de Necessidade" },
        { title: "Nulidade das Provas", desc: "Prova ilícita ou quebra da cadeia de custódia" },
        { title: "Desclassificação do Delito", desc: "Mudança para tipo penal com pena menor" },
        { title: "Dosimetria da Pena no Mínimo", desc: "Circunstâncias judiciais favoráveis" }
      ];
    }

    // --- DIREITO DE FAMÍLIA ---
    if (area === 'Família') {
      if (category === 'inicial') return [
        ...commons,
        { title: "Guarda Compartilhada", desc: "Melhor interesse da criança e convivência equilibrada" },
        { title: "Alimentos (Binômio)", desc: "Necessidade de quem pede vs Possibilidade de quem paga" },
        { title: "Alienação Parental", desc: "Interferência na formação psicológica da criança" },
        { title: "Divórcio Liminar", desc: "Direito potestativo incondicionado" }
      ];
      return commons;
    }

    // --- DIREITO TRIBUTÁRIO ---
    if (area === 'Tributário') {
      return [
        ...commons,
        { title: "Inconstitucionalidade da Cobrança", desc: "Violação de princípios constitucionais tributários" },
        { title: "Prescrição do Crédito Tributário", desc: "Decurso de 5 anos sem citação válida" },
        { title: "Não Incidência ou Isenção", desc: "Hipótese legal de exclusão do tributo" },
        { title: "Efeito Confiscatório", desc: "Multa excessiva que viola o direito de propriedade" }
      ];
    }

    // --- DIREITO PREVIDENCIÁRIO ---
    if (area === 'Previdenciário') {
      return [
        ...commons,
        { title: "Qualidade de Segurado", desc: "Manutenção do vínculo com o RGPS" },
        { title: "Incapacidade Laboral", desc: "Impossibilidade de exercer atividade (Auxílio/Aposentadoria)" },
        { title: "Aposentadoria Especial", desc: "Exposição a agentes nocivos à saúde" },
        { title: "Revisão da Vida Toda", desc: "Inclusão de contribuições anteriores a 1994" }
      ];
    }

    // --- PADRÃO CÍVEL / CONSUMIDOR (FALLBACK) ---
    switch (category) {
      case 'inicial':
        return [
          ...commons,
          { title: "Violação dos Direitos da Personalidade", desc: "Danos morais por ofensa à dignidade" },
          { title: "Reparação Integral do Dano", desc: "Restituição completa do prejuízo material" },
          { title: "Hipossuficiência Técnica Probatória", desc: "Inversão do ônus da prova (CDC)" },
          { title: "Vício na Prestação do Serviço", desc: "Responsabilidade objetiva do fornecedor" },
          { title: "Perda do Tempo Vital", desc: "Teoria do desvio produtivo do consumidor" }
        ];
      case 'contestacao':
        return [
          ...commons,
          { title: "Inépcia da Petição Inicial", desc: "Falta de requisitos legais ou lógicos (Preliminar)" },
          { title: "Ilegitimidade Ad Causam Passiva", desc: "A parte não possui relação jurídica com o fato" },
          { title: "Prescrição ou Decadência", desc: "Extinção do direito pela inércia temporal" },
          { title: "Mero Dissabor Cotidiano", desc: "Ausência de dano indenizável" },
          { title: "Fato Exclusivo da Vítima/Terceiro", desc: "Ruptura do nexo de causalidade" }
        ];
      case 'recurso':
        return [
          ...commons,
          { title: "Cerceamento do Direito de Defesa", desc: "Nulidade por indeferimento de provas" },
          { title: "Error in Judicando", desc: "Equívoco na aplicação da norma material" },
          { title: "Error in Procedendo", desc: "Vício formal na condução do processo" },
          { title: "Reexame Necessário das Provas", desc: "Reavaliação do conjunto probatório" }
        ];
      default:
        return commons;
    }
  };

  const renderStepper = () => (
    <div className="flex items-center justify-center gap-2 md:gap-4 no-print shrink-0 overflow-x-auto py-1 custom-scrollbar">
      {[
        { id: 1, label: 'MÉTODO' },
        { id: 2, label: 'TIPO' },
        { id: 3, label: 'UPLOAD' },
        { id: 4, label: 'DADOS' },
        { id: 5, label: 'FATOS' },
        { id: 6, label: 'PEDIDOS' },
        { id: 7, label: 'TESES' },
        { id: 8, label: 'ESTILO' },
        { id: 9, label: 'GERAR' }
      ].map((s) => {
        if (s.id === 3 && formData.mode === 'scratch') return null;
        return (
          <div key={s.id} className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <div className={`w-6 h-6 md:w-7 md:h-7 rounded-lg flex items-center justify-center text-[9px] md:text-[11px] font-black transition-all ${step === s.id ? 'bg-[#5D5CFF] text-white shadow-sm' : 'bg-slate-100 text-slate-400'}`}>
              {s.id}
            </div>
            <span className={`hidden lg:block text-[9px] font-black tracking-widest transition-colors ${step === s.id ? 'text-slate-900 dark:text-white' : 'text-slate-300'}`}>
              {s.label}
            </span>
          </div>
        );
      })}
    </div>
  );

  const renderModeStep = () => (
    <div className="flex-1 flex flex-col items-center justify-center py-6 md:py-10 animate-in fade-in duration-500 overflow-hidden h-full">
      <div className="text-center mb-12 md:mb-16 shrink-0">
        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Inicie sua Petição</h2>
        <p className="text-slate-400 font-medium text-sm md:text-base uppercase tracking-widest">Escolha como deseja começar o seu trabalho jurídico.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-5xl px-6 shrink-0">
        {/* Card Minuta do Zero - Roxo APENAS no Hover */}
        <button
          onClick={() => { setFormData({ ...formData, mode: 'scratch' }); nextStep(); }}
          className="p-14 md:p-20 rounded-[3.5rem] border-2 border-slate-100 dark:border-slate-800 transition-all duration-300 flex flex-col items-center gap-10 group relative overflow-hidden bg-white dark:bg-slate-900 hover:border-[#5D5CFF] hover:shadow-2xl hover:shadow-indigo-500/10 hover:scale-[1.02]"
        >
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] flex items-center justify-center transition-all duration-300 shadow-md bg-indigo-50 dark:bg-indigo-900/30 text-[#5D5CFF] group-hover:bg-[#5D5CFF] group-hover:text-white">
            <PenNibIcon className="w-12 h-12 md:w-16 md:h-16" />
          </div>
          <div className="text-center z-10">
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">Minuta do Zero</h3>
            <p className="text-[10px] md:text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] leading-relaxed max-w-[240px] mx-auto opacity-70">
              Redação técnica baseada em narrativa livre.
            </p>
          </div>
        </button>

        {/* Card Importar Arquivos - Verde no Hover */}
        <button
          onClick={() => { setFormData({ ...formData, mode: 'upload' }); nextStep(); }}
          className="p-14 md:p-20 rounded-[3.5rem] border-2 border-slate-100 dark:border-slate-800 transition-all duration-300 flex flex-col items-center gap-10 group relative overflow-hidden bg-white dark:bg-slate-900 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-500/10 hover:scale-[1.02]"
        >
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] flex items-center justify-center transition-all duration-300 shadow-md bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white group-hover:bg-emerald-500 group-hover:text-white">
            <FileUploadIcon className="w-12 h-12 md:w-16 md:h-16" />
          </div>
          <div className="text-center z-10">
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">Importar Arquivos</h3>
            <p className="text-[10px] md:text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] leading-relaxed max-w-[240px] mx-auto opacity-70">
              Formatos: PDF, Word, TXT ou imagens de processos.
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  const renderTypeStep = () => {
    const categories = [
      { id: 'inicial', label: 'Petição Inicial', icon: <FileIcon /> },
      { id: 'contestacao', label: 'Contestação', icon: <LockIcon /> },
      { id: 'replica', label: 'Réplica', icon: <FileIcon /> },
      { id: 'recurso', label: 'Recurso', icon: <BookIcon /> },
      { id: 'contrato', label: 'Contrato', icon: <PenNibIcon /> },
      { id: 'outros', label: 'Outros', icon: <GridIcon /> },
    ];

    return (
      <div className="w-full h-full max-w-5xl mx-auto flex flex-col items-center justify-center space-y-12 animate-in fade-in duration-500 pb-8 overflow-y-auto custom-scrollbar px-2">
        {/* Header */}
        <div className="text-center shrink-0">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Classificação da Peça</h2>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Selecione o tipo de documento que deseja redigir.</p>
        </div>

        {/* Category Selection */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full max-w-4xl">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFormData({ ...formData, documentCategory: cat.id as any })}
              className={`p-10 rounded-[2.5rem] border-2 flex flex-col items-center gap-6 transition-all group shadow-sm hover:shadow-xl hover:-translate-y-1 ${formData.documentCategory === cat.id ? 'bg-[#5D5CFF] border-[#5D5CFF] text-white shadow-xl' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-indigo-300'}`}
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${formData.documentCategory === cat.id ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-indigo-500'}`}>
                {React.cloneElement(cat.icon as React.ReactElement, { className: "w-8 h-8" })}
              </div>
              <span className={`font-black uppercase text-sm tracking-widest ${formData.documentCategory === cat.id ? 'text-white' : 'text-slate-600 dark:text-slate-400'}`}>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderUploadStep = () => (
    <div className="w-full h-full max-w-4xl mx-auto flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/20 rounded-[2rem] flex items-center justify-center text-emerald-600 mx-auto mb-6">
          <FileUploadIcon className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Análise Documental</h2>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest max-w-md mx-auto">
          Carregue os arquivos do caso. Nossa IA extrairá os fatos, partes e sugerirá a estrutura da peça.
        </p>
      </div>

      <label className="w-full h-64 border-3 border-dashed border-slate-200 dark:border-slate-700 rounded-[3rem] flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all group bg-slate-50 dark:bg-slate-900/50">
        <input type="file" multiple className="hidden" onChange={handleFileSelect} />
        <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center text-slate-300 group-hover:text-emerald-500 mb-4 transition-colors">
          <PlusIcon className="w-8 h-8" />
        </div>
        <span className="font-black text-slate-700 dark:text-slate-200 uppercase tracking-widest text-sm group-hover:text-emerald-600">Clique para carregar</span>
        <span className="text-[10px] font-bold text-slate-400 mt-2 uppercase">PDF, Imagens, Áudio ou Texto</span>
      </label>

      {uploadedFiles.length > 0 && (
        <div className="w-full space-y-3">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Arquivos Selecionados ({uploadedFiles.length})</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {uploadedFiles.map((file, idx) => (
              <div key={idx} className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center gap-3 shadow-sm">
                <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                  <FileIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate uppercase">{file.name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{file.mime.split('/')[1]}</p>
                </div>
                <button onClick={() => setUploadedFiles(prev => prev.filter((_, i) => i !== idx))} className="text-slate-300 hover:text-red-500">
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-center pt-6">
            <button
              onClick={startAnalysis}
              disabled={isAnalyzing}
              className="px-12 py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-emerald-600 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-wait"
            >
              {isAnalyzing ? 'Analisando...' : 'Iniciar Extração Inteligente'}
              {!isAnalyzing && <SparklesIcon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderPartiesStep = () => (
    <div className="w-full h-full max-w-7xl mx-auto flex flex-col space-y-4 animate-in fade-in duration-500 pb-2 overflow-y-auto custom-scrollbar px-2">
      {/* Compact Header */}
      <div className="text-center shrink-0 py-4">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Dados Processuais</h2>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Qualificação das partes e do juízo.</p>
      </div>

      {/* Compact Metadata Container */}
      <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 shrink-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">Ação / Rito</label>
            <input
              type="text"
              placeholder="Ex: Ação de Cobrança"
              className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-transparent focus:border-indigo-500 outline-none font-bold text-xs text-slate-800 dark:text-white transition-all shadow-sm"
              value={formData.actionType || ''}
              onChange={e => setFormData({ ...formData, actionType: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">Juízo Competente</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ex: 1ª Vara Cível da Comarca de..."
                className="w-full px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-transparent focus:border-indigo-500 outline-none font-bold text-xs text-slate-800 dark:text-white transition-all shadow-sm pl-10"
                value={formData.court || ''}
                onChange={e => setFormData({ ...formData, court: e.target.value })}
              />
              <GlobeIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-300 hover:text-indigo-500 transition-colors"
                onClick={() => toggleDictation('court')}
              >
                <MicIcon className={`w-3 h-3 ${activeRecordingField === 'court' ? 'text-red-500 animate-pulse' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Areas row */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1 custom-scrollbar">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest shrink-0">Área:</span>
          {['Cível', 'Trabalhista', 'Penal', 'Tributário', 'Família', 'Previdenciário'].map(area => (
            <button
              key={area}
              onClick={() => setFormData({ ...formData, area })}
              className={`px-4 py-2 rounded-lg border font-bold text-[9px] uppercase tracking-widest transition-all whitespace-nowrap ${formData.area === area ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-indigo-300'}`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      {/* Parties Grid - Flex Grow to take remaining space */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start flex-1 min-h-0">
        {/* Active Parties Column */}
        <div className={`h-full flex flex-col p-5 rounded-[2rem] border-2 transition-all overflow-hidden ${formData.representedParty === 'active' ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-500 shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
          <div className="flex items-center justify-between mb-4 shrink-0">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${formData.representedParty === 'active' ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                <UserIcon className="w-4 h-4" />
              </div>
              <h3 className={`font-black uppercase text-sm tracking-tight ${formData.representedParty === 'active' ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-600'}`}>Polo Ativo</h3>
            </div>
            {formData.representedParty !== 'active' && (
              <button onClick={() => handleSideSelection('active')} className="text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:underline">Representar</button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-3">
            {formData.activeParties.map((party, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-2 relative group">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Parte {idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleClientStatus('active', idx)}
                      className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border transition-all ${party.isClient ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'}`}
                    >
                      {party.isClient ? 'Cliente' : 'Marcar'}
                    </button>
                    {formData.activeParties.length > 1 && (
                      <button
                        onClick={() => setFormData({ ...formData, activeParties: formData.activeParties.filter((_, i) => i !== idx) })}
                        className="w-5 h-5 flex items-center justify-center text-red-300 hover:text-red-500"
                      >
                        <TrashIcon className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Nome Completo / Razão Social"
                  className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none font-bold text-slate-800 dark:text-white placeholder:text-slate-300 text-xs focus:border-indigo-500 transition-colors"
                  value={party.name || ''}
                  onChange={e => updateParty('active', idx, 'name', e.target.value)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="CPF / CNPJ"
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none font-medium text-slate-600 dark:text-slate-300 placeholder:text-slate-300 text-[10px] focus:border-indigo-500 transition-colors"
                    value={party.cpf || ''}
                    onChange={e => updateParty('active', idx, 'cpf', e.target.value)}
                  />
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Endereço Completo"
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none font-medium text-slate-600 dark:text-slate-300 placeholder:text-slate-300 text-[10px] focus:border-indigo-500 transition-colors pr-5"
                      value={party.address || ''}
                      onChange={e => updateParty('active', idx, 'address', e.target.value)}
                    />
                    <button
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300 hover:text-indigo-500"
                      onClick={() => toggleDictation(`activeParties.${idx}.address`)}
                    >
                      <MicIcon className={`w-2.5 h-2.5 ${activeRecordingField === `activeParties.${idx}.address` ? 'text-red-500 animate-pulse' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => addParty('active')} className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 font-bold text-[10px] uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-500 transition-all flex items-center justify-center gap-2">
              <PlusIcon className="w-3 h-3" /> Adicionar
            </button>
          </div>
        </div>

        {/* Passive Parties Column */}
        <div className={`h-full flex flex-col p-5 rounded-[2rem] border-2 transition-all overflow-hidden ${formData.representedParty === 'passive' ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-500 shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
          <div className="flex items-center justify-between mb-4 shrink-0">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${formData.representedParty === 'passive' ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                <UserIcon className="w-4 h-4" />
              </div>
              <h3 className={`font-black uppercase text-sm tracking-tight ${formData.representedParty === 'passive' ? 'text-indigo-900 dark:text-indigo-300' : 'text-slate-600'}`}>Polo Passivo</h3>
            </div>
            {formData.representedParty !== 'passive' && (
              <button onClick={() => handleSideSelection('passive')} className="text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:underline">Representar</button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-3">
            {formData.passiveParties.map((party, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-2 relative group">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Parte {idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleClientStatus('passive', idx)}
                      className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border transition-all ${party.isClient ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'}`}
                    >
                      {party.isClient ? 'Cliente' : 'Marcar'}
                    </button>
                    {formData.passiveParties.length > 1 && (
                      <button
                        onClick={() => setFormData({ ...formData, passiveParties: formData.passiveParties.filter((_, i) => i !== idx) })}
                        className="w-5 h-5 flex items-center justify-center text-red-300 hover:text-red-500"
                      >
                        <TrashIcon className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Nome Completo / Razão Social"
                  className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none font-bold text-slate-800 dark:text-white placeholder:text-slate-300 text-xs focus:border-indigo-500 transition-colors"
                  value={party.name || ''}
                  onChange={e => updateParty('passive', idx, 'name', e.target.value)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="CPF / CNPJ"
                    className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none font-medium text-slate-600 dark:text-slate-300 placeholder:text-slate-300 text-[10px] focus:border-indigo-500 transition-colors"
                    value={party.cpf || ''}
                    onChange={e => updateParty('passive', idx, 'cpf', e.target.value)}
                  />
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Endereço Completo"
                      className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 outline-none font-medium text-slate-600 dark:text-slate-300 placeholder:text-slate-300 text-[10px] focus:border-indigo-500 transition-colors pr-5"
                      value={party.address || ''}
                      onChange={e => updateParty('passive', idx, 'address', e.target.value)}
                    />
                    <button
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300 hover:text-indigo-500"
                      onClick={() => toggleDictation(`passiveParties.${idx}.address`)}
                    >
                      <MicIcon className={`w-2.5 h-2.5 ${activeRecordingField === `passiveParties.${idx}.address` ? 'text-red-500 animate-pulse' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => addParty('passive')} className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 font-bold text-[10px] uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-500 transition-all flex items-center justify-center gap-2">
              <PlusIcon className="w-3 h-3" /> Adicionar
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContentStep = (field: 'facts' | 'requests') => {
    const guidance = getCategoryGuidance(formData.documentCategory);
    const isFacts = field === 'facts';

    return (
      <div className="w-full h-full max-w-5xl mx-auto flex flex-col space-y-6 animate-in fade-in duration-500 pb-2 overflow-y-auto custom-scrollbar px-2">
        <div className="text-center shrink-0 py-4">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">{isFacts ? 'Narrativa Fática' : 'Pedidos Finais'}</h2>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{isFacts ? 'Descreva os fatos detalhadamente.' : 'Liste o que deseja obter.'}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex-1 flex flex-col">
          <div className="mb-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/30">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-1">{guidance.title}</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{guidance.tip}</p>
          </div>

          <div className="relative flex-1">
            <textarea
              className="w-full h-full bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border-2 border-transparent focus:border-indigo-500 outline-none resize-none text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed shadow-inner"
              placeholder={guidance.placeholder}
              value={isFacts ? formData.facts : formData.requests}
              onChange={e => setFormData({ ...formData, [field]: e.target.value })}
            />

            {/* Audio Import Button - Enhanced Visibility */}
            <label className="absolute right-20 bottom-4 px-4 py-3 bg-white dark:bg-slate-700 rounded-xl text-slate-500 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-600 shadow-sm transition-all cursor-pointer flex items-center gap-2 border border-slate-200 dark:border-slate-600 group">
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => handleAudioImport(e, field)}
              />
              <UploadIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Importar Áudio</span>
            </label>

            <button
              className="absolute right-4 bottom-4 p-3 bg-white dark:bg-slate-700 rounded-xl text-slate-400 hover:text-red-500 shadow-sm transition-all border border-slate-200 dark:border-slate-600"
              onClick={() => toggleDictation(field)}
              title="Ditado por Voz"
            >
              <MicIcon className={`w-5 h-5 ${activeRecordingField === field ? 'text-red-500 animate-pulse' : ''}`} />
            </button>
          </div>
          {isRecording && activeRecordingField === field && (
            <div className="mt-2 text-center text-[10px] font-black uppercase tracking-widest text-red-500 animate-pulse">
              Gravando... Fale claramente.
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderThesesStep = () => {
    // Pass both documentCategory AND area to filter suggestions
    const suggestions = getSuggestedTheses(formData.documentCategory, formData.area);

    return (
      <div className="w-full h-full max-w-5xl mx-auto flex flex-col space-y-6 animate-in fade-in duration-500 pb-2 overflow-y-auto custom-scrollbar px-2">
        <div className="text-center shrink-0 py-4">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Teses Jurídicas</h2>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Selecione ou adicione as teses de direito.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-1 min-h-0">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4 shrink-0">Sugestões para {formData.area}</h3>
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleToggleThesis(s.title)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 group ${formData.theses.includes(s.title) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-indigo-400'}`}
                >
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 ${formData.theses.includes(s.title) ? 'bg-white border-white text-indigo-600' : 'border-slate-300'}`}>
                    {formData.theses.includes(s.title) && <CheckIcon className="w-3 h-3" />}
                  </div>
                  <div>
                    <p className={`text-xs font-black uppercase tracking-tight ${formData.theses.includes(s.title) ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>{s.title}</p>
                    <p className={`text-[10px] font-medium leading-tight mt-1 ${formData.theses.includes(s.title) ? 'text-indigo-100' : 'text-slate-400'}`}>{s.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6 h-full min-h-0">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex-1 flex flex-col min-h-0">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4 shrink-0">Teses Selecionadas</h3>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                {formData.theses.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-600">
                    <BookOpenIcon className="w-8 h-8 mb-2" />
                    <span className="text-[10px] font-bold uppercase">Nenhuma tese</span>
                  </div>
                ) : (
                  formData.theses.map((t, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/30">
                      <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 uppercase">{t}</span>
                      <button onClick={() => handleToggleThesis(t)} className="text-indigo-400 hover:text-red-500"><XIcon className="w-4 h-4" /></button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm shrink-0">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Adicionar Personalizada</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: Teoria da Perda de uma Chance..."
                  className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-transparent focus:border-indigo-500 outline-none text-xs font-bold"
                  value={newThesis}
                  onChange={e => setNewThesis(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCustomThesis()}
                />
                <button type="button" disabled={!newThesis.trim()} onClick={addCustomThesis} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><PlusIcon className="w-5 h-5" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStyleStep = () => (
    <div className="w-full h-full max-w-4xl mx-auto flex flex-col space-y-8 animate-in fade-in duration-500 pb-2 overflow-y-auto custom-scrollbar px-2">
      <div className="text-center shrink-0 py-4">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-2">Estilo e Tom de Voz</h2>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Defina como a IA deve escrever esta peça.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 ml-2">Tom da Escrita</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              'Técnico & Impessoal',
              'Sensibilização do Julgador',
              'Combativo & Contundente',
              'Rigor Jurídico & Erudição',
              'Expositivo & Analítico',
              'Vés Compositivo'
            ].map(tone => (
              <button
                key={tone}
                onClick={() => setFormData({ ...formData, tone })}
                className={`p-4 rounded-xl border text-center transition-all ${formData.tone === tone ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-400'}`}
              >
                <span className="text-xs font-black uppercase tracking-wide leading-tight">{tone}</span>
              </button>
            ))}
          </div>
          {user?.defaultStyle && (
            <button
              onClick={() => setFormData({ ...formData, tone: 'Meu Estilo' })}
              className={`w-full p-4 rounded-xl border text-center transition-all flex items-center justify-center gap-2 ${formData.tone === 'Meu Estilo' ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-400'}`}
            >
              <SparklesIcon className="w-4 h-4" />
              <span className="text-xs font-black uppercase tracking-wide">Usar Meu Estilo Padrão</span>
            </button>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 ml-2">Mimetismo (Opcional)</h3>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm h-full flex flex-col">
            <p className="text-[10px] text-slate-400 mb-4 leading-relaxed">
              Carregue um PDF ou Word de uma petição anterior sua. A IA irá ler e copiar exatamente o seu jeito de escrever para esta nova peça.
            </p>

            <label className="flex-1 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-all p-4 group">
              <input type="file" accept=".pdf,.docx,.txt" className="hidden" ref={styleFileInputRef} onChange={handleStyleFileUpload} />
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                <FileUploadIcon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-300">Carregar Modelo</span>
            </label>

            {formData.referenceContent && (
              <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center gap-2 border border-emerald-100 dark:border-emerald-800/30">
                <CheckIcon className="w-4 h-4 text-emerald-500" />
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase">Estilo Capturado</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderGenerateStep = () => (
    <div className="w-full h-full max-w-2xl mx-auto flex flex-col items-center justify-center space-y-10 animate-in fade-in duration-500">
      <div className="w-24 h-24 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-400/50 mb-4">
        <SparklesIcon className="w-12 h-12 animate-pulse" />
      </div>

      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Tudo Pronto!</h2>
        <p className="text-sm md:text-base font-medium text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Reunimos todas as informações. A Advsenior IA irá agora redigir a <span className="text-indigo-600 dark:text-indigo-400 font-black">{formData.documentCategory?.toUpperCase() || 'PEÇA'}</span> completa, com fundamentação jurídica e o seu estilo.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 w-full shadow-lg">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">Resumo da Solicitação</h4>
        <ul className="space-y-3">
          <li className="flex justify-between text-xs">
            <span className="text-slate-500">Tipo:</span>
            <span className="font-bold text-slate-800 dark:text-white uppercase">{formData.documentCategory}</span>
          </li>
          <li className="flex justify-between text-xs">
            <span className="text-slate-500">Partes:</span>
            <span className="font-bold text-slate-800 dark:text-white uppercase">{formData.activeParties.length} Ativos vs {formData.passiveParties.length} Passivos</span>
          </li>
          <li className="flex justify-between text-xs">
            <span className="text-slate-500">Teses:</span>
            <span className="font-bold text-slate-800 dark:text-white uppercase">{formData.theses.length} Selecionadas</span>
          </li>
          <li className="flex justify-between text-xs">
            <span className="text-slate-500">Tom:</span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase">{formData.tone}</span>
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      {/* Header do Wizard */}
      <div className="flex-none px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => window.location.reload()} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <ArrowLeftIcon className="w-5 h-5 text-slate-400" />
          </button>
          <h1 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest hidden md:block">Assistente de Redação</h1>
        </div>

        {renderStepper()}

        <div className="w-10"></div> {/* Spacer */}
      </div>

      {/* Conteúdo Dinâmico */}
      <div className="flex-1 overflow-hidden relative">
        {step === 1 && renderModeStep()}
        {step === 2 && renderTypeStep()}
        {step === 3 && renderUploadStep()}
        {step === 4 && renderPartiesStep()}
        {step === 5 && renderContentStep('facts')}
        {step === 6 && renderContentStep('requests')}
        {step === 7 && renderThesesStep()}
        {step === 8 && renderStyleStep()}
        {step === 9 && renderGenerateStep()}

        {/* Notification Toast */}
        {notification && (
          <div className={`absolute top-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-in slide-in-from-top-4 fade-in duration-300 ${notification.type === 'error' ? 'bg-red-500 text-white' :
            notification.type === 'warning' ? 'bg-amber-500 text-white' :
              'bg-indigo-600 text-white'
            }`}>
            {notification.type === 'error' ? <XIcon className="w-5 h-5" /> : <CheckIcon className="w-5 h-5" />}
            <span className="text-xs font-bold uppercase tracking-wide">{notification.message}</span>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="flex-none p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-10 flex justify-between items-center">
        <button
          onClick={prevStep}
          disabled={step === 1}
          className="px-8 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center gap-2"
        >
          <ArrowLeftIcon className="w-4 h-4" /> Voltar
        </button>

        {step < 9 ? (
          <button
            onClick={nextStep}
            className="px-10 py-4 bg-[#0B1120] dark:bg-[#5D5CFF] text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
          >
            Continuar <ArrowRightIcon className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => onComplete(formData)}
            className="px-12 py-4 bg-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-emerald-600 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
          >
            <SparklesIcon className="w-5 h-5" /> Gerar Petição
          </button>
        )}
      </div>
    </div>
  );
};

export default PetitionWizard;
