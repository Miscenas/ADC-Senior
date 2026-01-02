import React, { useState } from 'react';
// import { GoogleGenAI } from "@google/genai";
import { CalcIcon, CalendarIcon, SparklesIcon, SendIcon, UserIcon, PrinterIcon, DownloadIcon } from './Icons';

// const ai = removed;

interface CalculationResult {
  salaryBalance: number;
  proportional13th: number;
  proportionalVacation: number;
  vacation13: number;
  noticePay: number;
  fgtsFine: number;
  daysWorkedLastMonth: number;
  months13th: number;
  monthsVacation: number;
  daysToPay: number;
  // Totais e Descontos
  totalGross: number; // Total Bruto
  inssSalary: number;
  inss13th: number;
  irpfSalary: number;
  irpf13th: number;
  totalDeductions: number;
  totalNet: number; // Total Líquido
}

const LaborCalculator: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(0);
  const [fgtsBalance, setFgtsBalance] = useState<number>(0);
  const [exitReason, setExitReason] = useState<string>("Dispensa sem Justa Causa");
  const [admissionDate, setAdmissionDate] = useState<string>("");
  const [terminationDate, setTerminationDate] = useState<string>("");
  const [lastPaymentDay, setLastPaymentDay] = useState<string>("");
  const [result, setResult] = useState<CalculationResult | null>(null);

  // AI Assistant States
  const [aiQuery, setAiQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Funções Auxiliares de Cálculo de Impostos (Tabela 2025 Estimada/Vigente)
  const calculateINSS = (baseValue: number): number => {
    let discount = 0;
    // Teto do INSS 2025 (R$ 8.157,41) - Progressivo
    let remaining = baseValue;
    if (remaining > 8157.41) remaining = 8157.41; // Limita ao teto para cálculo

    // 1ª Faixa: 7,5% até 1.518,00
    if (remaining > 0) {
      const slice = Math.min(remaining, 1518.00);
      discount += slice * 0.075;
    }
    // 2ª Faixa: 9% de 1.518,01 até 2.793,88
    if (remaining > 1518.00) {
      const slice = Math.min(remaining, 2793.88) - 1518.00;
      discount += slice * 0.09;
    }
    // 3ª Faixa: 12% de 2.793,89 até 4.190,83
    if (remaining > 2793.88) {
      const slice = Math.min(remaining, 4190.83) - 2793.88;
      discount += slice * 0.12;
    }
    // 4ª Faixa: 14% de 4.190,84 até 8.157,41
    if (remaining > 4190.83) {
      const slice = remaining - 4190.83;
      discount += slice * 0.14;
    }
    return discount;
  };

  const calculateIRPF = (baseValue: number, deductedINSS: number): number => {
    const netBase = baseValue - deductedINSS;
    // Tabela Progressiva Mensal (Vigência 2025 - Simplificada)
    if (netBase <= 2259.20) return 0;
    if (netBase <= 2826.65) return (netBase * 0.075) - 169.44;
    if (netBase <= 3751.05) return (netBase * 0.15) - 381.44;
    if (netBase <= 4664.68) return (netBase * 0.225) - 662.77;
    return (netBase * 0.275) - 896.00;
  };

  const calculateRescision = () => {
    // Agora a base é sempre o Salário Bruto contratual
    const calculationBase = grossSalary;

    if (!calculationBase || !admissionDate || !terminationDate) {
      alert("Por favor, preencha o Salário Bruto, Data de Admissão e Data de Demissão.");
      return;
    }

    const start = new Date(admissionDate);
    const end = new Date(terminationDate);

    if (end < start) {
      alert("A data de demissão não pode ser anterior à data de admissão.");
      return;
    }

    // 1. Saldo de Salário (Calculado a partir do Último Dia de Pagamento)
    let daysToPay = 0;
    if (lastPaymentDay) {
      const lastPay = new Date(lastPaymentDay);
      if (lastPay >= end) {
        daysToPay = 0;
      } else {
        // Diferença em dias entre o último pagamento e a demissão
        const diffTime = Math.abs(end.getTime() - lastPay.getTime());
        daysToPay = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }
    } else {
      // Se não informado, assume os dias trabalhados no mês da demissão
      daysToPay = end.getDate();
    }

    const salaryBalance = (calculationBase / 30) * daysToPay;

    // 2. 13º Proporcional
    const currentYearStart = new Date(end.getFullYear(), 0, 1);
    const effectiveStart13 = start > currentYearStart ? start : currentYearStart;
    let months13th = end.getMonth() - effectiveStart13.getMonth() + 1;
    if (end.getDate() < 15) months13th -= 1;
    if (months13th < 0) months13th = 0;
    const proportional13th = (calculationBase / 12) * months13th;

    // 3. Férias Proporcionais + 1/3
    const totalMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    const monthsVacation = (totalMonths % 12) + (end.getDate() >= 15 ? 1 : 0);
    const proportionalVacation = (calculationBase / 12) * monthsVacation;
    const vacation13 = proportionalVacation / 3;

    // 4. Aviso Prévio Indenizado
    let noticePay = 0;
    if (exitReason === "Dispensa sem Justa Causa") {
      const yearsWorked = Math.floor(totalMonths / 12);
      const noticeDays = 30 + (yearsWorked * 3);
      noticePay = (calculationBase / 30) * noticeDays;
    }

    // 5. Multa FGTS
    let fgtsFine = 0;
    if (exitReason === "Dispensa sem Justa Causa") {
      fgtsFine = fgtsBalance * 0.4;
    } else if (exitReason === "Acordo Comum") {
      fgtsFine = fgtsBalance * 0.2;
    }

    // Ajustes por motivo
    let finalSalaryBalance = salaryBalance;
    let final13 = proportional13th;
    let finalVac = proportionalVacation;
    let finalVac13 = vacation13;

    if (exitReason === "Justa Causa") {
      final13 = 0;
      finalVac = 0;
      finalVac13 = 0;
      noticePay = 0;
    } else if (exitReason === "Pedido de Demissão") {
      noticePay = 0;
      fgtsFine = 0;
    }

    const totalGross = finalSalaryBalance + final13 + finalVac + finalVac13 + noticePay + fgtsFine;

    // CÁLCULO DE DESCONTOS
    // INSS incide sobre Saldo de Salário e 13º Salário (Separadamente)
    const inssSalary = calculateINSS(finalSalaryBalance);
    const inss13th = calculateINSS(final13);

    // IRPF incide sobre (Base - INSS). Férias Indenizadas e Aviso Prévio Indenizado geralmente são isentos na rescisão.
    const irpfSalary = calculateIRPF(finalSalaryBalance, inssSalary);
    const irpf13th = calculateIRPF(final13, inss13th);

    const totalDeductions = inssSalary + inss13th + irpfSalary + irpf13th;
    const totalNet = totalGross - totalDeductions;

    setResult({
      salaryBalance: finalSalaryBalance,
      proportional13th: final13,
      proportionalVacation: finalVac,
      vacation13: finalVac13,
      noticePay,
      fgtsFine,
      daysWorkedLastMonth: end.getDate(),
      months13th,
      monthsVacation,
      daysToPay,
      totalGross,
      inssSalary,
      inss13th,
      irpfSalary,
      irpf13th,
      totalDeductions,
      totalNet
    });

    // Limpa interação anterior ao recalcular
    setAiResponse("");
    setAiQuery("");
  };

  const handlePrintReport = () => {
    if (!result) return;

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return;

    const htmlContent = `
    <!DOCTYPE html>
    <html>
        <head>
        <title>Relatório de Cálculo Trabalhista - Advsenior IA</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;900&display=swap" rel="stylesheet">
        <style>
            body { font-family: 'Inter', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            @media print {
                .no-print { display: none; }
            }
        </style>
        </head>
        <body class="bg-white p-12 max-w-4xl mx-auto">
        
        <div class="flex items-center justify-between border-b-2 border-slate-100 pb-8 mb-8">
            <div class="flex items-center gap-4">
                <div class="w-14 h-14 bg-indigo-600 rounded-xl flex items-center justify-center text-white print:bg-indigo-600">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 15.75V18m-3-2.25V18m-3-2.25V18m3-3H18M9 3.75h6c.621 0 1.125.504 1.125v14.25c0 .621-.504 1.125-1.125 1.125H9a1.125 1.125 0 0 1-1.125-1.125V4.875c0-.621.504-1.125 1.125-1.125ZM9 7.5h6" />
                    </svg>
                </div>
                <div>
                    <h1 class="text-2xl font-black text-slate-900 uppercase tracking-tight">Cálculo Trabalhista</h1>
                    <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Advsenior IA • Simulação Rescisória</p>
                </div>
            </div>
            <div class="text-right">
                <p class="text-xs font-bold text-slate-400 uppercase">Data da Emissão</p>
                <p class="text-sm font-black text-slate-800">${new Date().toLocaleDateString('pt-BR')}</p>
            </div>
        </div>

        <div class="bg-slate-50 rounded-3xl p-8 mb-10 border border-slate-100 print:bg-slate-50">
            <h3 class="text-xs font-black text-indigo-600 uppercase tracking-widest mb-6 border-b border-slate-200 pb-2">Parâmetros do Contrato</h3>
            <div class="grid grid-cols-2 gap-y-6 gap-x-12">
                <div>
                    <p class="text-[10px] font-bold text-slate-400 uppercase mb-1">Salário Bruto Base</p>
                    <p class="text-lg font-black text-slate-900">R$ ${grossSalary.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                    <p class="text-[10px] font-bold text-slate-400 uppercase mb-1">Saldo FGTS</p>
                    <p class="text-lg font-black text-slate-900">R$ ${fgtsBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
                 <div>
                    <p class="text-[10px] font-bold text-slate-400 uppercase mb-1">Data de Admissão</p>
                    <p class="text-sm font-bold text-slate-800">${new Date(admissionDate).toLocaleDateString('pt-BR')}</p>
                </div>
                <div>
                    <p class="text-[10px] font-bold text-slate-400 uppercase mb-1">Data de Demissão</p>
                    <p class="text-sm font-bold text-slate-800">${new Date(terminationDate).toLocaleDateString('pt-BR')}</p>
                </div>
                <div class="col-span-2">
                    <p class="text-[10px] font-bold text-slate-400 uppercase mb-1">Motivo do Desligamento</p>
                    <p class="text-sm font-bold text-slate-800 px-4 py-2 bg-white rounded-lg inline-block border border-slate-200">${exitReason}</p>
                </div>
            </div>
        </div>

        <div class="mb-8">
            <h3 class="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 px-2">Verbas Brutas (Créditos)</h3>
            <table class="w-full mb-8">
                <thead class="bg-slate-100 text-slate-500 font-bold text-[10px] uppercase">
                    <tr>
                        <th class="py-3 px-4 text-left rounded-l-xl">Descrição</th>
                        <th class="py-3 px-4 text-right rounded-r-xl">Valor</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-800">Saldo de Salário (${result.daysToPay} dias)</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-slate-800">R$ ${result.salaryBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-800">13º Salário Proporcional (${result.months13th}/12)</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-slate-800">R$ ${result.proportional13th.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-800">Férias Proporcionais + 1/3</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-slate-800">R$ ${(result.proportionalVacation + result.vacation13).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-800">Aviso Prévio Indenizado</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-slate-800">R$ ${result.noticePay.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-800">Multa do FGTS</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-slate-800">R$ ${result.fgtsFine.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr class="bg-indigo-50">
                        <td class="py-3 px-4 text-sm font-black text-indigo-900 uppercase">Total Bruto</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-indigo-900">R$ ${result.totalGross.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                </tbody>
            </table>

            <h3 class="text-xs font-black text-red-600 uppercase tracking-widest mb-4 px-2">Descontos (Débitos)</h3>
            <table class="w-full">
                <thead class="bg-red-50 text-red-800 font-bold text-[10px] uppercase">
                    <tr>
                        <th class="py-3 px-4 text-left rounded-l-xl">Descrição</th>
                        <th class="py-3 px-4 text-right rounded-r-xl">Valor</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-red-50">
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-700">INSS (Sobre Salário e 13º)</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-red-600">- R$ ${(result.inssSalary + result.inss13th).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr>
                        <td class="py-3 px-4 text-sm font-bold text-slate-700">IRPF (Sobre Salário e 13º)</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-red-600">- R$ ${(result.irpfSalary + result.irpf13th).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr class="bg-red-50">
                        <td class="py-3 px-4 text-sm font-black text-red-900 uppercase">Total Descontos</td>
                        <td class="py-3 px-4 text-right text-sm font-black text-red-900">- R$ ${result.totalDeductions.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="bg-slate-900 rounded-3xl p-10 text-white flex items-center justify-between print:bg-slate-900 print:text-white mb-12">
            <div>
                <p class="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">Total Líquido Estimado</p>
                <p class="text-4xl font-black tracking-tight">R$ ${result.totalNet.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
             <div class="text-right">
                <p class="text-[9px] font-medium opacity-50 max-w-[200px]">Valores já com descontos legais de INSS e IRPF aplicados conforme tabelas 2025.</p>
            </div>
        </div>

        <div class="border-t border-slate-100 pt-8 text-center space-y-2">
            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Documento gerado automaticamente pela plataforma Advsenior IA</p>
            <p class="text-[9px] text-slate-300">Este relatório é uma simulação e não possui força de sentença judicial. Os cálculos de impostos são estimativas progressivas.</p>
        </div>

        <script>
            window.onload = () => { setTimeout(() => { window.print(); window.close(); }, 800); }
        </script>
        </body>
    </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const exportToCSV = () => {
    if (!result) return;

    const csvContent = [
      ["CÁLCULO TRABALHISTA - ADVSENIOR IA"],
      ["Data da Simulação", new Date().toLocaleDateString('pt-BR')],
      [],
      ["DADOS DO CONTRATO"],
      ["Salário Bruto", `R$ ${grossSalary.toFixed(2).replace('.', ',')}`],
      ["Saldo FGTS", `R$ ${fgtsBalance.toFixed(2).replace('.', ',')}`],
      ["Admissão", new Date(admissionDate).toLocaleDateString('pt-BR')],
      ["Demissão", new Date(terminationDate).toLocaleDateString('pt-BR')],
      ["Motivo", exitReason],
      [],
      ["CRÉDITOS (VERBAS BRUTAS)", "REFERÊNCIA", "VALOR (R$)"],
      ["Saldo de Salário", `${result.daysToPay} dias`, result.salaryBalance.toFixed(2).replace('.', ',')],
      ["13º Salário Proporcional", `${result.months13th}/12 avos`, result.proportional13th.toFixed(2).replace('.', ',')],
      ["Férias Proporcionais + 1/3", `${result.monthsVacation} avos`, (result.proportionalVacation + result.vacation13).toFixed(2).replace('.', ',')],
      ["Aviso Prévio Indenizado", "Projeção CLT", result.noticePay.toFixed(2).replace('.', ',')],
      ["Multa FGTS", "40%/20%", result.fgtsFine.toFixed(2).replace('.', ',')],
      ["TOTAL BRUTO", "", result.totalGross.toFixed(2).replace('.', ',')],
      [],
      ["DÉBITOS (DESCONTOS)", "REFERÊNCIA", "VALOR (R$)"],
      ["INSS", "Tabela 2025", (result.inssSalary + result.inss13th).toFixed(2).replace('.', ',')],
      ["IRPF", "Tabela 2025", (result.irpfSalary + result.irpf13th).toFixed(2).replace('.', ',')],
      ["TOTAL DESCONTOS", "", result.totalDeductions.toFixed(2).replace('.', ',')],
      [],
      ["TOTAL LÍQUIDO A RECEBER", "", result.totalNet.toFixed(2).replace('.', ',')]
    ].map(e => e.join(";")).join("\n");

    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `calculo_rescisao_liquido_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* AI Removed for Security */
  const handleAiConsultation = async () => {
    if (!aiQuery.trim()) return;

    setIsAiLoading(true);
    setAiResponse("");

    try {
      // Import dinâmico ou uso direto se já importado. 
      // Como não alterei os imports no topo neste passo (limitado), vou assumir que preciso adicionar o import ou usar require se fosse node, mas aqui é react.
      // Correção: Vou substituir o import no topo em um passo separado ou assumir que o usuario vai aceitar que eu adicione o import.
      // Melhor: Fazer o replace deste bloco e adicionar o import no topo na mesma "sessão" mental, porem ferramentas separadas.

      const { consultLaborAI } = await import('../services/geminiService'); // Import dinâmico para garantir
      const response = await consultLaborAI(aiQuery, result);
      setAiResponse(response);
    } catch (err) {
      setAiResponse("Erro de comunicação com o assistente.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="w-full h-full max-w-full mx-auto space-y-10 animate-in fade-in duration-700 pb-20 overflow-y-auto custom-scrollbar px-2 md:px-6">
      <div className="space-y-1 shrink-0">
        <h2 className="text-4xl font-black text-[#0B1120] dark:text-white uppercase tracking-tight">Calculadora Trabalhista</h2>
        <p className="text-slate-400 dark:text-slate-600 font-black text-xs uppercase tracking-[0.2em]">Simulação Rescisória CLT 2025</p>
      </div>

      <div className="bg-white dark:bg-slate-900 p-10 md:p-14 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl space-y-8 shrink-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Salário Bruto (R$)</label>
            <input
              type="number"
              placeholder="0,00"
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-lg font-black text-slate-800 dark:text-slate-100 shadow-inner"
              value={grossSalary || ''}
              onChange={(e) => setGrossSalary(Number(e.target.value))}
            />
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Saldo do FGTS (R$)</label>
            <input
              type="number"
              placeholder="0,00"
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-lg font-black text-slate-800 dark:text-slate-100 shadow-inner"
              value={fgtsBalance || ''}
              onChange={(e) => setFgtsBalance(Number(e.target.value))}
            />
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Motivo da Saída</label>
            <select
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-sm font-bold text-slate-800 dark:text-slate-100 shadow-inner appearance-none cursor-pointer"
              value={exitReason}
              onChange={(e) => setExitReason(e.target.value)}
            >
              <option>Dispensa sem Justa Causa</option>
              <option>Pedido de Demissão</option>
              <option>Justa Causa</option>
              <option>Acordo Comum</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Data de Admissão</label>
            <div className="relative">
              <input
                type="date"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-sm font-bold text-slate-800 dark:text-slate-100 shadow-inner uppercase"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
              />
              <CalendarIcon className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Data de Demissão</label>
            <div className="relative">
              <input
                type="date"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-sm font-bold text-slate-800 dark:text-slate-100 shadow-inner uppercase"
                value={terminationDate}
                onChange={(e) => setTerminationDate(e.target.value)}
              />
              <CalendarIcon className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Último Dia de Pagamento</label>
            <div className="relative">
              <input
                type="date"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-sm font-bold text-slate-800 dark:text-slate-100 shadow-inner uppercase"
                value={lastPaymentDay}
                onChange={(e) => setLastPaymentDay(e.target.value)}
              />
              <CalendarIcon className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 dark:text-slate-600 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-center">
          <button
            onClick={calculateRescision}
            className="w-full md:w-auto px-16 py-4 bg-[#0B1120] dark:bg-[#5D5CFF] hover:bg-slate-800 dark:hover:bg-indigo-700 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-3"
          >
            Calcular Rescisão
          </button>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-top-4 duration-500 pb-10">
          <div className="lg:col-span-2 space-y-10">
            {/* Detalhamento das Verbas */}
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
              <div className="p-8 bg-slate-900 dark:bg-black text-white flex items-center justify-between">
                <h3 className="text-xl font-black uppercase tracking-tight">Detalhamento das Verbas</h3>
                <div className="text-indigo-400 flex items-center gap-2">
                  <SparklesIcon className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Cálculo Preciso Advsenior ia</span>
                </div>
              </div>

              <div className="p-10 space-y-6">
                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">Saldo de Salário</span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase">{result.daysToPay} dias a pagar</span>
                  </div>
                  <span className="text-lg font-black text-slate-700 dark:text-slate-300">R$ {result.salaryBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">13º Salário Proporcional</span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase">{result.months13th}/12 meses</span>
                  </div>
                  <span className="text-lg font-black text-slate-700 dark:text-slate-300">R$ {result.proportional13th.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">Férias Proporcionais</span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase">{result.monthsVacation} meses + 1/3 Constitucional</span>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-slate-700 dark:text-slate-300">R$ {(result.proportionalVacation + result.vacation13).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-600 font-bold uppercase">Base: R$ {result.proportionalVacation.toLocaleString('pt-BR')} | 1/3: R$ {result.vacation13.toLocaleString('pt-BR')}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">Aviso Prévio Indenizado</span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase">{exitReason === 'Dispensa sem Justa Causa' ? 'Projetado conforme CLT' : 'Não aplicável'}</span>
                  </div>
                  <span className="text-lg font-black text-slate-700 dark:text-slate-300">R$ {result.noticePay.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">Multa Rescisória FGTS</span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase">{exitReason === 'Dispensa sem Justa Causa' ? '40% sobre o saldo informado' : 'Regras específicas'}</span>
                  </div>
                  <span className="text-lg font-black text-slate-700 dark:text-slate-300">R$ {result.fgtsFine.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Seção de Descontos no Card de Detalhamento */}
                <div className="pt-4 mt-4 border-t-2 border-dashed border-red-100 dark:border-red-900/30">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-1.5 h-4 bg-red-500 rounded-full"></div>
                    <h4 className="text-xs font-black text-red-600 dark:text-red-400 uppercase tracking-widest">Descontos Oficiais (Estimado 2025)</h4>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">INSS (Salário + 13º)</span>
                    <span className="text-sm font-black text-red-600 dark:text-red-400">- R$ {(result.inssSalary + result.inss13th).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">IRPF (Salário + 13º)</span>
                    <span className="text-sm font-black text-red-600 dark:text-red-400">- R$ {(result.irpfSalary + result.irpf13th).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Assistant Section */}
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600">
                  <SparklesIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">Assistente de Cálculo</h4>
                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Solicite ajustes ou explicações sobre os valores</p>
                </div>
              </div>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Ex: Adicionar 10h extras a 50%, ou explicar o aviso prévio..."
                  className="w-full pl-6 pr-16 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-2 border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-xs font-bold text-slate-800 dark:text-white placeholder:text-slate-400 transition-all shadow-inner"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAiConsultation()}
                  disabled={isAiLoading}
                />
                <button
                  onClick={handleAiConsultation}
                  disabled={isAiLoading || !aiQuery.trim()}
                  className="absolute right-2 top-2 bottom-2 w-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAiLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <SendIcon className="w-4 h-4" />}
                </button>
              </div>

              {aiResponse && (
                <div className="mt-6 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                  {/* Header da Resposta */}
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 px-8 py-4 border-b border-indigo-100 dark:border-indigo-800/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400">
                        <SparklesIcon className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-black uppercase tracking-widest text-indigo-900 dark:text-indigo-100">Parecer Técnico da IA</h4>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Base CLT 2025</span>
                  </div>

                  {/* Corpo da Resposta */}
                  <div className="p-8">
                    <div
                      className="prose prose-sm prose-slate dark:prose-invert max-w-none 
                            text-slate-600 dark:text-slate-300 font-medium leading-relaxed
                            prose-strong:text-indigo-700 dark:prose-strong:text-indigo-400 prose-strong:font-black
                            prose-li:marker:text-indigo-500"
                      dangerouslySetInnerHTML={{ __html: aiResponse }}
                    />

                    <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">
                        * A análise acima é uma estimativa baseada nos dados inseridos e não substitui cálculo judicial oficial.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-indigo-600 text-white p-10 rounded-[3rem] shadow-2xl flex flex-col justify-between min-h-[300px] relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-2">Total Líquido Estimado</p>
                <h4 className="text-5xl font-black tracking-tighter mb-1">R$ {result.totalNet.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h4>
                <p className="text-[10px] font-medium opacity-60 uppercase tracking-widest mb-4">Bruto: R$ {result.totalGross.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>

              <div className="relative z-10 space-y-4">
                <p className="text-xs font-medium leading-relaxed opacity-70 italic">
                  * Cálculo simulado com descontos progressivos de INSS e IRPF (Tabela 2025). Deduções de dependentes não inclusas.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={handlePrintReport}
                    className="w-full py-4 bg-white text-indigo-700 rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <PrinterIcon className="w-4 h-4" /> Imprimir
                  </button>
                  <button
                    onClick={exportToCSV}
                    className="w-full py-4 bg-indigo-800/50 border border-indigo-400/30 text-white rounded-2xl font-black text-[10px] md:text-[11px] uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-indigo-800"
                  >
                    <DownloadIcon className="w-4 h-4" /> Planilha
                  </button>
                </div>
              </div>

              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl space-y-4">
              <h5 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Nota de Precisão</h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                A utilização do <span className="text-indigo-600 dark:text-indigo-400 font-bold">Último Dia de Pagamento</span> como marco inicial garante que a simulação compute apenas os dias residuais devidos, oferecendo um valor de saldo de salário fiel à realidade contábil.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaborCalculator;
