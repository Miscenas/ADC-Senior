// Serviço para integração com DJE (Diário de Justiça Eletrônico)
import { supabase } from './supabase';

export interface DJEPublication {
  id: string;
  numero: string;
  dataPublicacao: string;
  tribunal: string;
  vara: string;
  processo: string;
  partes: string[];
  conteudo: string;
  tipo: 'intimacao' | 'citacao' | 'sentenca' | 'despacho' | 'outro';
  prazo?: {
    dias: number;
    tipoPrazo: 'comum' | 'em dobro' | 'quádruplo' | 'quíntuplo';
    dataInicio: string;
    dataFim: string;
    descricao: string;
  };
}

export interface PrazoFromDJE {
  titulo: string;
  processo: string;
  dataPrazo: string;
  diasUteis: boolean;
  descricao: string;
  tipoAto: string;
  tribunal: string;
}

/**
 * Analisa publicação do DJE para extrair prazos automaticamente
 */
export const analyzeDJEPublication = async (publication: DJEPublication): Promise<PrazoFromDJE | null> => {
  try {
    // Usar Edge Function para análise com IA
    const { data, error } = await supabase.functions.invoke('analyze-dje', {
      body: { publication }
    });

    if (error) {
      console.error('Erro ao analisar DJE:', error);
      return null;
    }

    return data.prazo || null;
  } catch (error) {
    console.error('Erro na análise DJE:', error);
    return null;
  }
};

/**
 * Busca publicações no DJE para um processo específico
 */
export const searchDJEPublications = async (processo: string): Promise<DJEPublication[]> => {
  try {
    // Mock - em produção seria integrado com API real do DJE
    const mockPublications: DJEPublication[] = [
      {
        id: '1',
        numero: '2024.001.234567-8',
        dataPublicacao: '2024-12-29',
        tribunal: 'TJSP',
        vara: '1ª Vara Cível',
        processo: '2024.001.234567-8',
        partes: ['José da Silva', 'Banco Financeiro S.A.'],
        conteudo: 'INTIMAÇÃO para apresentar contestação no prazo de 15 (quinze) dias...',
        tipo: 'intimacao',
        prazo: {
          dias: 15,
          tipoPrazo: 'comum',
          dataInicio: '2024-12-30',
          dataFim: '2025-01-13',
          descricao: 'Apresentação de Contestação'
        }
      },
      {
        id: '2',
        numero: '2024.002.345678-9',
        dataPublicacao: '2024-12-28',
        tribunal: 'TJRJ',
        vara: '3ª Vara de Família',
        processo: '2024.002.345678-9',
        partes: ['Maria Santos', 'João Pereira'],
        conteudo: 'CITAÇÃO para comparecer em audiência...',
        tipo: 'citacao',
        prazo: {
          dias: 5,
          tipoPrazo: 'comum',
          dataInicio: '2024-12-29',
          dataFim: '2025-01-02',
          descricao: 'Audiência de Conciliação'
        }
      }
    ];

    return mockPublications.filter(p => p.processo === processo);
  } catch (error) {
    console.error('Erro ao buscar publicações DJE:', error);
    return [];
  }
};

/**
 * Converte prazo do DJE para formato do Deadlines
 */
export const convertDJEPrazoToDeadline = (prazo: PrazoFromDJE) => {
  return {
    title: prazo.titulo,
    processNumber: prazo.processo,
    date: prazo.dataPrazo,
    sendEmail: true,
    status: 'pending' as const,
    source: 'DJE',
    description: `${prazo.descricao}\nTribunal: ${prazo.tribunal}\nTipo: ${prazo.tipoAto}`,
    isBusinessDays: prazo.diasUteis
  };
};

/**
 * Importa prazos de publicações DJE automaticamente
 */
export const importDJEPrazos = async (processo: string): Promise<any[]> => {
  try {
    console.log('🔍 Buscando publicações DJE para o processo:', processo);

    const publications = await searchDJEPublications(processo);
    const prazos: any[] = [];

    for (const publication of publications) {
      if (publication.prazo) {
        const prazo = {
          id: Math.random().toString(36).substr(2, 9),
          title: publication.prazo.descricao,
          processNumber: publication.processo,
          date: publication.prazo.dataFim,
          sendEmail: true,
          status: 'pending' as const,
          source: 'DJE',
          tribunal: publication.tribunal,
          tipoAto: publication.tipo,
          dataPublicacao: publication.dataPublicacao
        };

        prazos.push(prazo);
        console.log('✅ Prazo identificado:', prazo.title);
      }
    }

    return prazos;
  } catch (error) {
    console.error('❌ Erro ao importar prazos DJE:', error);
    return [];
  }
};

/**
 * Importa audiências de publicações DJE automaticamente
 */
export const importDJEHearings = async (processo: string): Promise<any[]> => {
  try {
    console.log('🔍 Buscando audiências no DJE para o processo:', processo);

    // Busca publicações (mockado)
    const publications = await searchDJEPublications(processo);
    const hearings: any[] = [];

    for (const pub of publications) {
      // Verifica se o conteúdo menciona audiência ou se o prazo descrição é sobre audiência
      const contentUpper = pub.conteudo.toUpperCase();
      const isHearing = contentUpper.includes('AUDIÊNCIA') || contentUpper.includes('CONCILIAÇÃO');

      if (isHearing) {
        const hearingData = {
          case_title: `Audiência - ${pub.partes[0]} vs ${pub.partes[1]}`,
          case_number: pub.processo,
          date: pub.prazo?.dataFim || new Date().toISOString().split('T')[0],
          time: '14:00', // Padrão se não extraído
          type: contentUpper.includes('VIRTUAL') ? 'virtual' : 'presencial',
          location: pub.vara,
          tribunal: pub.tribunal,
          status: 'scheduled',
          observations: `Extraído automaticamente do DJE em ${pub.dataPublicacao}. Conteúdo: ${pub.conteudo.substring(0, 100)}...`
        };

        hearings.push(hearingData);
        console.log('✅ Audiência identificada:', hearingData.case_title);
      }
    }

    return hearings;
  } catch (error) {
    console.error('❌ Erro ao importar audiências DJE:', error);
    return [];
  }
};
