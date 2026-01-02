
import { supabase } from "./supabase";
// Import removido propositalmente para segurança.
// import { GoogleGenAI, Type } from "@google/genai";
import { PetitionFormData, Party, UploadedFile } from "../types";
import { UsageService } from "./databaseService";

// --- INTERFACES (Mantidas para compatibilidade) ---

export interface JurisprudenceResult {
  content: string;
  sources: { title: string; uri: string }[];
}

export interface LegislationResult {
  officialText: string;
  interpretation: string;
  sources: { title: string; uri: string }[];
}

export interface ProcessMetadata {
  classe: string;
  assunto: string;
  tribunal: string;
  distribuicao: string;
  partes: string;
  ultimaMovimentacao: string;
  resumo: string;
  detalhes?: {
    vara?: string;
    situacao?: string;
    instancia?: string;
  };
}

// --- HELPERS ---
const isValidUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

// --- FUNÇÕES EXPORTADAS ---

export const generatePetition = async (data: PetitionFormData): Promise<string> => {
  console.log('🚀 Iniciando geração via Edge Function (Segura)...');

  // Limpar ID se não for UUID válido para evitar quebra na Edge Function
  const sanitizedData = { ...data };
  if (sanitizedData.id && !isValidUUID(sanitizedData.id)) {
    delete sanitizedData.id;
  }

  try {
    const { data: result, error } = await supabase.functions.invoke('generate-petition', {
      body: { data: sanitizedData }
    });

    if (error) {
      console.error("❌ Erro Edge Function:", error);
      return `<p>Erro na geração da petição. Tente novamente.</p>`;
    }

    const generatedContent = result.generatedContent || "";

    // Log de uso: estimativa grosseira (1 token ~= 4 caracteres)
    const estimatedTokens = Math.ceil(generatedContent.length / 4);
    await UsageService.logAction('GENERATE_PETITION', estimatedTokens, {
      type: data.documentCategory,
      area: data.area
    });

    return generatedContent;
  } catch (error: any) {
    console.error("❌ Erro chamada IA:", error);
    return `<p>Erro de conexão. Verifique sua internet.</p>`;
  }
};

// Funções desativadas para segurança (Stubs seguros)

export const analyzeMultipleDocuments = async (files: UploadedFile[]): Promise<any> => {
  console.log('🚀 Iniciando análise de documentos via Edge Function...');
  try {
    const { data: result, error } = await supabase.functions.invoke('analyze-document', {
      body: { files }
    });

    if (error) {
      console.error("❌ Erro HTTP Edge Function:", error);
      return null;
    }

    if (result && result.success === false) {
      console.error("❌ Erro Lógico Edge Function:", result);
      alert(`Erro na análise: ${result.error}\n\nTente novamente ou verifique se o arquivo é válido.`);
      return null;
    }

    console.log('✅ Análise concluída com sucesso!', result);

    // Log de uso
    await UsageService.logAction('ANALYZE_DOCUMENTS', 500); // Custo fixo estimado para análise

    return result; // Retorna o JSON direto
  } catch (error: any) {
    console.error("❌ Erro chamada IA (Análise):", error);
    return null;
  }
};

export const editWithAI = async (currentText: string, instruction: string): Promise<string> => {
  console.log("🚀 Enviando instrução de edição para Edge Function...");
  try {
    const { data: result, error } = await supabase.functions.invoke('edit-text', {
      body: { currentText, instruction }
    });

    if (error) {
      console.error("❌ Erro Edge Function (Edit):", error);
      alert("Erro ao editar o texto. Tente novamente.");
      return currentText;
    }

    if (result && result.error) {
      console.error("❌ Erro Lógico Edge Function (Edit):", result);
      alert(`Erro no editor: ${result.error}`);
      return currentText;
    }

    const editedText = result.editedText || currentText;

    // Log de uso
    const estimatedTokens = Math.ceil(editedText.length / 4);
    await UsageService.logAction('EDIT_TEXT', estimatedTokens, { instruction });

    return editedText;
  } catch (error: any) {
    console.error("❌ Erro local (Edit):", error);
    return currentText;
  }
};

// --- JURISPRUDÊNCIA & LEGISLAÇÃO (Conectado à Edge Function 'legal-research') ---

export const searchJurisprudence = async (query: string): Promise<JurisprudenceResult> => {
  console.log("🚀 Pesquisando jurisprudência via Edge Function...");
  try {
    const { data, error } = await supabase.functions.invoke('legal-research', {
      body: { query, type: 'jurisprudence' }
    });

    if (error) throw error;
    if (data.error) throw new Error(data.error);

    // Log de uso
    await UsageService.logAction('SEARCH_JURISPRUDENCE', 200, { query });

    return data as JurisprudenceResult;
  } catch (error: any) {
    console.error("❌ Erro Jurisprudência:", error);
    return {
      content: "Não foi possível realizar a pesquisa no momento. Tente novamente em instantes.",
      sources: []
    };
  }
};

export const searchLegislation = async (query: string): Promise<LegislationResult> => {
  console.log("🚀 Pesquisando legislação via Edge Function...");
  try {
    const { data, error } = await supabase.functions.invoke('legal-research', {
      body: { query, type: 'legislation' }
    });

    if (error) throw error;
    if (data.error) throw new Error(data.error);

    // Log de uso
    await UsageService.logAction('SEARCH_LEGISLATION', 200, { query });

    return data as LegislationResult;
  } catch (error: any) {
    console.error("❌ Erro Legislação:", error);
    return {
      officialText: "Erro na busca.",
      interpretation: "Não foi possível acessar a base legal.",
      sources: []
    };
  }
};

// --- CALCULADORA TRABALHISTA (Conectado à Edge Function 'labor-consult') ---

export const consultLaborAI = async (query: string, context: any): Promise<string> => {
  console.log("🚀 Consultando IA Trabalhista...");
  try {
    const { data, error } = await supabase.functions.invoke('labor-consult', {
      body: { query, context }
    });

    if (error) throw error;
    if (data.error) throw new Error(data.error);

    // Log de uso
    const estimatedTokens = Math.ceil(data.response.length / 4);
    await UsageService.logAction('LABOR_CONSULT', estimatedTokens, { query });

    return data.response;
  } catch (error: any) {
    console.error("❌ Erro Calculadora IA:", error);
    return "Desculpe, não consegui processar sua dúvida sobre o cálculo no momento.";
  }
};

// --- METADADOS DE PROCESSO (Conectado à Edge Function 'process-metadata') ---

export const fetchProcessMetadata = async (processNumber: string): Promise<ProcessMetadata> => {
  console.log('🚀 Buscando metadados do processo:', processNumber);
  try {
    const { data, error } = await supabase.functions.invoke('process-metadata', {
      body: { processNumber }
    });

    if (error) {
      console.error("❌ Erro Edge Function (Process Metadata):", error);
      // Retornar dados básicos em caso de erro
      return {
        classe: "Processo Judicial",
        assunto: "Informações não disponíveis",
        tribunal: "Não identificado",
        distribuicao: new Date().toLocaleDateString('pt-BR'),
        partes: "Não disponível",
        ultimaMovimentacao: "Não disponível",
        resumo: "Não foi possível obter informações detalhadas deste processo. Verifique o número e tente novamente."
      };
    }

    if (data.error) {
      console.error("❌ Erro lógico Edge Function (Process Metadata):", data.error);
      return {
        classe: "Processo Judicial",
        assunto: "Informações não disponíveis",
        tribunal: "Não identificado",
        distribuicao: new Date().toLocaleDateString('pt-BR'),
        partes: "Não disponível",
        ultimaMovimentacao: "Não disponível",
        resumo: "Não foi possível obter informações detalhadas deste processo. Verifique o número e tente novamente."
      };
    }

    return data as ProcessMetadata;
  } catch (error: any) {
    console.error("❌ Erro ao buscar metadados do processo:", error);
    return {
      classe: "Processo Judicial",
      assunto: "Informações não disponíveis",
      tribunal: "Não identificado",
      distribuicao: new Date().toLocaleDateString('pt-BR'),
      partes: "Não disponível",
      ultimaMovimentacao: "Não disponível",
      resumo: "Erro de conexão ao buscar informações do processo. Tente novamente mais tarde."
    };
  }
};
