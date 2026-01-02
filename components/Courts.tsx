import React from 'react';
import { GlobeIcon } from './Icons';

// Estilos CSS para garantir barra de rolagem
const scrollStyles = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 8px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
  .dark .custom-scrollbar::-webkit-scrollbar-track {
    background: #1e293b;
  }
  .dark .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #475569;
  }
  .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #64748b;
  }
`;

const Courts: React.FC = () => {
  // Tribunais Superiores
  const superiorCourts = [
    { name: 'STF - Supremo Tribunal Federal', url: 'https://portal.stf.jus.br/peticionamento/', description: 'Peticionamento Eletrônico STF' },
    { name: 'STJ - Superior Tribunal de Justiça', url: 'https://www.stj.jus.br/peticionamento-eletronico/', description: 'PJe STJ - Processo Eletrônico' },
    { name: 'TST - Tribunal Superior do Trabalho', url: 'https://pje.tst.jus.br/', description: 'PJe Trabalho - TST' },
    { name: 'STM - Superior Tribunal Militar', url: 'https://www.stm.jus.br/peticionamento-eletronico/', description: 'Peticionamento Eletrônico STM' },
    { name: 'TSE - Tribunal Superior Eleitoral', url: 'https://pje.tse.jus.br/', description: 'PJe Eleitoral - TSE' },
  ];

  // Justiça Federal - TRFs
  const federalCourts = [
    { name: 'TRF 1ª Região (DF, GO, MT, MS, TO, BA, PI, MA, PA, AM, AP, RR, AC)', url: 'https://pje1g.trf1.jus.br/', description: 'PJe TRF1' },
    { name: 'TRF 2ª Região (RJ, ES)', url: 'https://pje.trf2.jus.br/', description: 'PJe TRF2' },
    { name: 'TRF 3ª Região (SP, MS)', url: 'https://pje.trf3.jus.br/', description: 'PJe TRF3' },
    { name: 'TRF 4ª Região (RS, SC, PR)', url: 'https://pje.trf4.jus.br/', description: 'PJe TRF4' },
    { name: 'TRF 5ª Região (PE, CE, RN, PB, AL, SE)', url: 'https://pje.trf5.jus.br/', description: 'PJe TRF5' },
    { name: 'TRF 6ª Região (PI, CE, MA, PA, AM, AP)', url: 'https://pje.trf6.jus.br/', description: 'PJe TRF6' },
  ];

  // Justiça Estadual - TJs
  const stateCourts = [
    { name: 'TJAC - Acre', url: 'https://pje.tjac.jus.br/', description: 'PJe Acre' },
    { name: 'TJAL - Alagoas', url: 'https://pje.tjal.jus.br/', description: 'PJe Alagoas' },
    { name: 'TJAP - Amapá', url: 'https://pje.tjap.jus.br/', description: 'PJe Amapá' },
    { name: 'TJAM - Amazonas', url: 'https://pje.tjam.jus.br/', description: 'PJe Amazonas' },
    { name: 'TJBA - Bahia', url: 'https://pje.tjba.jus.br/', description: 'PJe Bahia' },
    { name: 'TJCE - Ceará', url: 'https://pje.tjce.jus.br/', description: 'PJe Ceará' },
    { name: 'TJDF - Distrito Federal', url: 'https://pje.tjdft.jus.br/', description: 'PJe DF' },
    { name: 'TJES - Espírito Santo', url: 'https://pje.tjes.jus.br/', description: 'PJe Espírito Santo' },
    { name: 'TJGO - Goiás', url: 'https://pje.tjgo.jus.br/', description: 'PJe Goiás' },
    { name: 'TJMA - Maranhão', url: 'https://pje.tjma.jus.br/', description: 'PJe Maranhão' },
    { name: 'TJMG - Minas Gerais', url: 'https://pje.tjmg.jus.br/', description: 'PJe Minas Gerais' },
    { name: 'TJMS - Mato Grosso do Sul', url: 'https://pje.tjms.jus.br/', description: 'PJe Mato Grosso do Sul' },
    { name: 'TJMT - Mato Grosso', url: 'https://pje.tjmt.jus.br/', description: 'PJe Mato Grosso' },
    { name: 'TJPA - Pará', url: 'https://pje.tjpa.jus.br/', description: 'PJe Pará' },
    { name: 'TJPB - Paraíba', url: 'https://pje.tjpb.jus.br/', description: 'PJe Paraíba' },
    { name: 'TJPE - Pernambuco', url: 'https://pje.tjpe.jus.br/', description: 'PJe Pernambuco' },
    { name: 'TJPI - Piauí', url: 'https://pje.tjpi.jus.br/', description: 'PJe Piauí' },
    { name: 'TJPR - Paraná', url: 'https://pje.pr.jus.br/', description: 'PJe Paraná' },
    { name: 'TJRJ - Rio de Janeiro', url: 'https://pje.tjrj.jus.br/', description: 'PJe Rio de Janeiro' },
    { name: 'TJRN - Rio Grande do Norte', url: 'https://pje.tjrn.jus.br/', description: 'PJe Rio Grande do Norte' },
    { name: 'TJRS - Rio Grande do Sul', url: 'https://pje.tjrs.jus.br/', description: 'PJe Rio Grande do Sul' },
    { name: 'TJRO - Rondônia', url: 'https://pje.tjro.jus.br/', description: 'PJe Rondônia' },
    { name: 'TJRR - Roraima', url: 'https://pje.tjrr.jus.br/', description: 'PJe Roraima' },
    { name: 'TJSC - Santa Catarina', url: 'https://pje.tjsc.jus.br/', description: 'PJe Santa Catarina' },
    { name: 'TJSP - São Paulo', url: 'https://esaj.tjsp.jus.br/', description: 'e-SAJ São Paulo' },
    { name: 'TJSE - Sergipe', url: 'https://pje.tjse.jus.br/', description: 'PJe Sergipe' },
    { name: 'TJTO - Tocantins', url: 'https://pje.tjto.jus.br/', description: 'PJe Tocantins' },
  ];

  // Justiça do Trabalho - TRTs
  const laborCourts = [
    { name: 'TRT 1ª Região - Rio de Janeiro', url: 'https://pje.trt1.jus.br/', description: 'PJe Trabalho RJ' },
    { name: 'TRT 2ª Região - São Paulo', url: 'https://pje.trt2.jus.br/', description: 'PJe Trabalho SP' },
    { name: 'TRT 3ª Região - Minas Gerais', url: 'https://pje.trt3.jus.br/', description: 'PJe Trabalho MG' },
    { name: 'TRT 4ª Região - Rio Grande do Sul', url: 'https://pje.trt4.jus.br/', description: 'PJe Trabalho RS' },
    { name: 'TRT 5ª Região - Bahia', url: 'https://pje.trt5.jus.br/', description: 'PJe Trabalho BA' },
    { name: 'TRT 6ª Região - Pernambuco', url: 'https://pje.trt6.jus.br/', description: 'PJe Trabalho PE' },
    { name: 'TRT 7ª Região - Ceará', url: 'https://pje.trt7.jus.br/', description: 'PJe Trabalho CE' },
    { name: 'TRT 8ª Região - Pará', url: 'https://pje.trt8.jus.br/', description: 'PJe Trabalho PA' },
    { name: 'TRT 9ª Região - Paraná', url: 'https://pje.trt9.jus.br/', description: 'PJe Trabalho PR' },
    { name: 'TRT 10ª Região - Distrito Federal', url: 'https://pje.trt10.jus.br/', description: 'PJe Trabalho DF' },
    { name: 'TRT 11ª Região - Amazonas', url: 'https://pje.trt11.jus.br/', description: 'PJe Trabalho AM' },
    { name: 'TRT 12ª Região - Santa Catarina', url: 'https://pje.trt12.jus.br/', description: 'PJe Trabalho SC' },
    { name: 'TRT 13ª Região - Bahia', url: 'https://pje.trt13.jus.br/', description: 'PJe Trabalho BA' },
    { name: 'TRT 14ª Região - Rondônia', url: 'https://pje.trt14.jus.br/', description: 'PJe Trabalho RO' },
    { name: 'TRT 15ª Região - Campinas', url: 'https://pje.trt15.jus.br/', description: 'PJe Trabalho Campinas' },
    { name: 'TRT 16ª Região - Maranhão', url: 'https://pje.trt16.jus.br/', description: 'PJe Trabalho MA' },
    { name: 'TRT 17ª Região - Espírito Santo', url: 'https://pje.trt17.jus.br/', description: 'PJe Trabalho ES' },
    { name: 'TRT 18ª Região - Goiás', url: 'https://pje.trt18.jus.br/', description: 'PJe Trabalho GO' },
    { name: 'TRT 19ª Região - Alagoas', url: 'https://pje.trt19.jus.br/', description: 'PJe Trabalho AL' },
    { name: 'TRT 20ª Região - Sergipe', url: 'https://pje.trt20.jus.br/', description: 'PJe Trabalho SE' },
    { name: 'TRT 21ª Região - Rio Grande do Norte', url: 'https://pje.trt21.jus.br/', description: 'PJe Trabalho RN' },
    { name: 'TRT 22ª Região - Piauí', url: 'https://pje.trt22.jus.br/', description: 'PJe Trabalho PI' },
    { name: 'TRT 23ª Região - Ceará', url: 'https://pje.trt23.jus.br/', description: 'PJe Trabalho CE' },
    { name: 'TRT 24ª Região - Mato Grosso do Sul', url: 'https://pje.trt24.jus.br/', description: 'PJe Trabalho MS' },
  ];

  // Justiça Eleitoral - TREs
  const electoralCourts = [
    { name: 'TRE-AC - Acre', url: 'https://pje.tre-ac.jus.br/', description: 'PJe Eleitoral AC' },
    { name: 'TRE-AL - Alagoas', url: 'https://pje.tre-al.jus.br/', description: 'PJe Eleitoral AL' },
    { name: 'TRE-AP - Amapá', url: 'https://pje.tre-ap.jus.br/', description: 'PJe Eleitoral AP' },
    { name: 'TRE-AM - Amazonas', url: 'https://pje.tre-am.jus.br/', description: 'PJe Eleitoral AM' },
    { name: 'TRE-BA - Bahia', url: 'https://pje.tre-ba.jus.br/', description: 'PJe Eleitoral BA' },
    { name: 'TRE-CE - Ceará', url: 'https://pje.tre-ce.jus.br/', description: 'PJe Eleitoral CE' },
    { name: 'TRE-DF - Distrito Federal', url: 'https://pje.tre-df.jus.br/', description: 'PJe Eleitoral DF' },
    { name: 'TRE-ES - Espírito Santo', url: 'https://pje.tre-es.jus.br/', description: 'PJe Eleitoral ES' },
    { name: 'TRE-GO - Goiás', url: 'https://pje.tre-go.jus.br/', description: 'PJe Eleitoral GO' },
    { name: 'TRE-MA - Maranhão', url: 'https://pje.tre-ma.jus.br/', description: 'PJe Eleitoral MA' },
    { name: 'TRE-MG - Minas Gerais', url: 'https://pje.tre-mg.jus.br/', description: 'PJe Eleitoral MG' },
    { name: 'TRE-MS - Mato Grosso do Sul', url: 'https://pje.tre-ms.jus.br/', description: 'PJe Eleitoral MS' },
    { name: 'TRE-MT - Mato Grosso', url: 'https://pje.tre-mt.jus.br/', description: 'PJe Eleitoral MT' },
    { name: 'TRE-PA - Pará', url: 'https://pje.tre-pa.jus.br/', description: 'PJe Eleitoral PA' },
    { name: 'TRE-PB - Paraíba', url: 'https://pje.tre-pb.jus.br/', description: 'PJe Eleitoral PB' },
    { name: 'TRE-PE - Pernambuco', url: 'https://pje.tre-pe.jus.br/', description: 'PJe Eleitoral PE' },
    { name: 'TRE-PI - Piauí', url: 'https://pje.tre-pi.jus.br/', description: 'PJe Eleitoral PI' },
    { name: 'TRE-PR - Paraná', url: 'https://pje.tre-pr.jus.br/', description: 'PJe Eleitoral PR' },
    { name: 'TRE-RJ - Rio de Janeiro', url: 'https://pje.tre-rj.jus.br/', description: 'PJe Eleitoral RJ' },
    { name: 'TRE-RN - Rio Grande do Norte', url: 'https://pje.tre-rn.jus.br/', description: 'PJe Eleitoral RN' },
    { name: 'TRE-RO - Rondônia', url: 'https://pje.tre-ro.jus.br/', description: 'PJe Eleitoral RO' },
    { name: 'TRE-RR - Roraima', url: 'https://pje.tre-rr.jus.br/', description: 'PJe Eleitoral RR' },
    { name: 'TRE-RS - Rio Grande do Sul', url: 'https://pje.tre-rs.jus.br/', description: 'PJe Eleitoral RS' },
    { name: 'TRE-SC - Santa Catarina', url: 'https://pje.tre-sc.jus.br/', description: 'PJe Eleitoral SC' },
    { name: 'TRE-SE - Sergipe', url: 'https://pje.tre-se.jus.br/', description: 'PJe Eleitoral SE' },
    { name: 'TRE-SP - São Paulo', url: 'https://pje.tre-sp.jus.br/', description: 'PJe Eleitoral SP' },
    { name: 'TRE-TO - Tocantins', url: 'https://pje.tre-to.jus.br/', description: 'PJe Eleitoral TO' },
  ];

  const CourtSection = ({ title, courts, color }: { title: string; courts: typeof superiorCourts; color: string }) => (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-lg">
      <h3 className={`text-lg font-black ${color} uppercase tracking-tight mb-6 flex items-center gap-3`}>
        <GlobeIcon className="w-6 h-6" />
        {title}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courts.map((court, index) => (
          <a
            key={index}
            href={court.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all group border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 group-hover:bg-indigo-500 mt-2 flex-shrink-0"></div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-tight mb-1">
                {court.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                {court.description}
              </p>
            </div>
            <svg className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <style>{scrollStyles}</style>
      <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-20 overflow-y-auto custom-scrollbar px-2 max-h-[calc(100vh-120px)]">
      
      {/* Header */}
      <div className="text-center space-y-4 pt-4">
        <div className="inline-flex p-4 bg-cyan-50 dark:bg-cyan-900/30 rounded-3xl mb-4">
          <GlobeIcon className="w-10 h-10 text-cyan-600 dark:text-cyan-400" />
        </div>
        <h2 className="text-4xl font-black text-[#0B1120] dark:text-white uppercase tracking-tight">Tribunais do Brasil</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto">
          Acesso direto aos sistemas de peticionamento eletrônico de todos os tribunais brasileiros.
        </p>
      </div>

      {/* Search Info */}
      <div className="bg-cyan-50 dark:bg-cyan-900/20 p-6 rounded-[2rem] border border-cyan-200 dark:border-cyan-800">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-cyan-500 rounded-2xl flex items-center justify-center text-white flex-shrink-0">
            <GlobeIcon className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h4 className="font-black text-cyan-800 dark:text-cyan-200 text-sm uppercase tracking-tight">Acesso Rápido</h4>
            <p className="text-[11px] font-bold text-cyan-700 dark:text-cyan-300 leading-relaxed">
              Links diretos para os sistemas oficiais de peticionamento eletrônico. Clique em qualquer tribunal para acessar o portal oficial.
            </p>
          </div>
        </div>
      </div>

      {/* Tribunal Sections */}
      <div className="space-y-8">
        <CourtSection title="Tribunais Superiores" courts={superiorCourts} color="text-indigo-600 dark:text-indigo-400" />
        <CourtSection title="Justiça Federal - TRFs" courts={federalCourts} color="text-emerald-600 dark:text-emerald-400" />
        <CourtSection title="Justiça Estadual - TJs" courts={stateCourts} color="text-blue-600 dark:text-blue-400" />
        <CourtSection title="Justiça do Trabalho - TRTs" courts={laborCourts} color="text-orange-600 dark:text-orange-400" />
        <CourtSection title="Justiça Eleitoral - TREs" courts={electoralCourts} color="text-purple-600 dark:text-purple-400" />
      </div>

      {/* Footer */}
      <div className="text-center py-8 border-t border-slate-200 dark:border-slate-800">
        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">
          Links atualizados com os portais oficiais de peticionamento eletrônico
        </p>
      </div>
      </div>
    </>
  );
};

export default Courts;
