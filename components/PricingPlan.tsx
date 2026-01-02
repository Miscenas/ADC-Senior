
import React from 'react';
import { CheckIcon, SparklesIcon, ScalesIcon, FileIcon, MetadataIcon, GlobeIcon } from './Icons';

const PricingPlan: React.FC = () => {
  const plans = [
    {
      name: 'Essencial',
      price: 'R$ 127',
      period: '/mês',
      description: 'Para advogados autônomos iniciando a automação.',
      features: [
        'Até 15 Petições Geradas/mês (Gemini Pro)',
        'Cálculos Trabalhistas Ilimitados',
        'Pesquisa de Jurisprudência Ilimitada',
        'Editor de Texto Jurídico',
        'Suporte por E-mail'
      ],
      cta: 'Começar Agora',
      current: false,
      color: 'slate',
      highlight: false
    },
    {
      name: 'Profissional',
      price: 'R$ 247',
      period: '/mês',
      description: 'O favorito para bancas e advogados atuantes.',
      features: [
        'Até 60 Petições Geradas/mês',
        'Mimetismo de Estilo (Upload de PDFs)',
        'Análise de Documentos (Upload Ilimitado)',
        'Editor Copilot (Revisão em Tempo Real)',
        'Suporte Prioritário WhatsApp',
        'Acesso ao Gemini 3 Pro (Raciocínio Sênior)'
      ],
      cta: 'Assinar Profissional',
      current: true,
      color: 'indigo',
      highlight: true,
      popular: true
    },
    {
      name: 'Escritório',
      price: 'R$ 597',
      period: '/mês',
      description: 'Automação total para equipes de alta performance.',
      features: [
        'Petições Ilimitadas (Fair Use)',
        'Integração API Tribunais (Push de Andamentos)',
        'Gestão de Equipe (Até 5 usuários)',
        'Protocolo Automático (Em breve)',
        'Gerente de Contas Dedicado',
        'API Personalizada'
      ],
      cta: 'Falar com Consultor',
      current: false,
      color: 'slate',
      highlight: false
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-16 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Planos e Assinaturas</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-medium max-w-2xl mx-auto">
          Escolha o plano ideal para a escala do seu escritório e potencialize sua redação jurídica com IA Sênior.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto items-stretch px-4">
        {plans.map((plan, idx) => (
          <div 
            key={idx} 
            className={`
              relative bg-white dark:bg-slate-900 rounded-[3rem] border-2 flex flex-col transition-all duration-500
              ${plan.highlight 
                ? 'border-indigo-600 dark:border-indigo-500 shadow-2xl scale-105 z-10' 
                : 'border-slate-100 dark:border-slate-800 shadow-xl hover:border-slate-300 dark:hover:border-slate-700'}
            `}
          >
            {plan.popular && (
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-indigo-600 dark:bg-indigo-500 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg whitespace-nowrap">
                Mais Escolhido
              </div>
            )}

            <div className="p-10 space-y-6 flex-1">
              <div className="space-y-2">
                <h3 className={`text-xl font-black uppercase tracking-tight ${plan.highlight ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{plan.price}</span>
                  <span className="text-slate-400 dark:text-slate-500 font-bold uppercase text-[10px]">{plan.period}</span>
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{plan.description}</p>
              </div>

              <div className="h-px bg-slate-100 dark:bg-slate-800 w-full"></div>

              <ul className="space-y-4">
                {plan.features.map((feature, fidx) => (
                  <li key={fidx} className="flex items-start gap-3">
                    <div className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${plan.highlight ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
                      <CheckIcon className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-tight">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-10 pt-0">
              <button 
                className={`
                  w-full py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95
                  ${plan.current 
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-default border border-transparent' 
                    : plan.highlight 
                        ? 'bg-[#5D5CFF] text-white hover:bg-indigo-700 shadow-xl shadow-indigo-200 dark:shadow-none'
                        : 'bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }
                `}
              >
                {plan.current ? 'Seu Plano Atual' : plan.cta}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Trust Badges */}
      <div className="bg-slate-50 dark:bg-slate-900/50 p-12 rounded-[4rem] border border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-10 items-center text-center">
        <div className="space-y-2">
           <div className="flex justify-center text-indigo-600 dark:text-indigo-400 mb-2"><ScalesIcon className="w-8 h-8" /></div>
           <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Segurança Jurídica</p>
           <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed uppercase">Seus dados protegidos por criptografia de ponta a ponta.</p>
        </div>
        <div className="space-y-2">
           <div className="flex justify-center text-indigo-600 dark:text-indigo-400 mb-2"><GlobeIcon className="w-8 h-8" /></div>
           <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Conexão Tribunais</p>
           <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed uppercase">Monitoramento automático via API DataJud CNJ.</p>
        </div>
        <div className="space-y-2">
           <div className="flex justify-center text-indigo-600 dark:text-indigo-400 mb-2"><MetadataIcon className="w-8 h-8" /></div>
           <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Cancelamento Livre</p>
           <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed uppercase">Sem fidelidade. Cancele sua assinatura a qualquer momento.</p>
        </div>
      </div>
    </div>
  );
};

export default PricingPlan;
