import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { PetitionService, DeadlineService, HearingService, DashboardService, MigrationService } from '../services/databaseService';
import { PetitionFormData } from '../types';

// Hook para petições
export function usePetitions() {
  const [petitions, setPetitions] = useState<PetitionFormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPetitions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Tentar carregar do Supabase primeiro
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        const dbPetitions = await PetitionService.getAll();
        
        // Converter para formato esperado
        const formattedPetitions = dbPetitions.map(p => ({
          id: p.id,
          title: p.title,
          content: p.content || '',
          status: p.status as any,
          documentCategory: p.document_category as any,
          area: p.area,
          actionType: p.action_type,
          court: p.court,
          parties: p.parties || [],
          createdAt: new Date(p.created_at).getTime(),
          mode: 'scratch' as const
        }));
        
        setPetitions(formattedPetitions);
      } else {
        // Fallback para localStorage
        const saved = localStorage.getItem('advsenior-petitions');
        if (saved) {
          const parsed = JSON.parse(saved);
          setPetitions(parsed);
        }
      }
    } catch (err) {
      console.error('Erro ao carregar petições:', err);
      setError('Erro ao carregar petições');
      
      // Fallback para localStorage
      const saved = localStorage.getItem('advsenior-petitions');
      if (saved) {
        const parsed = JSON.parse(saved);
        setPetitions(parsed);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPetitions();
  }, [loadPetitions]);

  const savePetition = useCallback(async (petition: PetitionFormData) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        // Salvar no Supabase
        await PetitionService.create({
          title: petition.title || 'Petição sem título',
          content: petition.content,
          status: petition.status || 'draft',
          document_category: petition.documentCategory,
          area: petition.area,
          action_type: petition.actionType,
          court: petition.court,
          parties: petition.parties || []
        });
      } else {
        // Salvar no localStorage
        const updated = [...petitions, petition];
        setPetitions(updated);
        localStorage.setItem('advsenior-petitions', JSON.stringify(updated));
      }
      
      await loadPetitions();
    } catch (err) {
      console.error('Erro ao salvar petição:', err);
      throw err;
    }
  }, [petitions, loadPetitions]);

  const updatePetition = useCallback(async (id: string, updates: Partial<PetitionFormData>) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        await PetitionService.update(id, {
          title: updates.title,
          content: updates.content,
          status: updates.status,
          document_category: updates.documentCategory,
          area: updates.area,
          action_type: updates.actionType,
          court: updates.court,
          parties: updates.parties
        });
      } else {
        const updated = petitions.map(p => 
          p.id === id ? { ...p, ...updates } : p
        );
        setPetitions(updated);
        localStorage.setItem('advsenior-petitions', JSON.stringify(updated));
      }
      
      await loadPetitions();
    } catch (err) {
      console.error('Erro ao atualizar petição:', err);
      throw err;
    }
  }, [petitions, loadPetitions]);

  const deletePetition = useCallback(async (id: string) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        await PetitionService.delete(id);
      } else {
        const updated = petitions.filter(p => p.id !== id);
        setPetitions(updated);
        localStorage.setItem('advsenior-petitions', JSON.stringify(updated));
      }
      
      await loadPetitions();
    } catch (err) {
      console.error('Erro ao excluir petição:', err);
      throw err;
    }
  }, [petitions, loadPetitions]);

  return {
    petitions,
    loading,
    error,
    savePetition,
    updatePetition,
    deletePetition,
    refresh: loadPetitions
  };
}

// Hook para prazos
export function useDeadlines() {
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDeadlines = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        const dbDeadlines = await DeadlineService.getAll();
        setDeadlines(dbDeadlines);
      } else {
        // Mock data para não logados
        setDeadlines([
          {
            id: '1',
            title: 'Apresentar Contestação',
            date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            daysLeft: 5,
            type: 'processual',
            status: 'urgent',
            process: '1001234-56.2024.8.26.0100',
            tribunal: 'TJSP'
          }
        ]);
      }
    } catch (err) {
      console.error('Erro ao carregar prazos:', err);
      setError('Erro ao carregar prazos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeadlines();
  }, [loadDeadlines]);

  const createDeadline = useCallback(async (deadline: any) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        await DeadlineService.create(deadline);
      }
      
      await loadDeadlines();
    } catch (err) {
      console.error('Erro ao criar prazo:', err);
      throw err;
    }
  }, [loadDeadlines]);

  return {
    deadlines,
    loading,
    error,
    createDeadline,
    refresh: loadDeadlines
  };
}

// Hook para audiências
export function useHearings() {
  const [hearings, setHearings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHearings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        const dbHearings = await HearingService.getAll();
        setHearings(dbHearings);
      } else {
        // Mock data para não logados
        setHearings([
          {
            id: '1',
            caseNumber: '1001234-56.2024.8.26.0100',
            caseTitle: 'Ação de Indenização',
            date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            time: '14:30',
            type: 'presencial',
            location: 'Fórum Central - 3ª Vara Cível',
            judge: 'Dr. João Silva',
            status: 'scheduled',
            tribunal: 'TJSP',
            vara: '3ª Vara Cível'
          }
        ]);
      }
    } catch (err) {
      console.error('Erro ao carregar audiências:', err);
      setError('Erro ao carregar audiências');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHearings();
  }, [loadHearings]);

  const createHearing = useCallback(async (hearing: any) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        await HearingService.create(hearing);
      }
      
      await loadHearings();
    } catch (err) {
      console.error('Erro ao criar audiência:', err);
      throw err;
    }
  }, [loadHearings]);

  return {
    hearings,
    loading,
    error,
    createHearing,
    refresh: loadHearings
  };
}

// Hook para estatísticas do dashboard
export function useDashboardStats() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        const dbStats = await DashboardService.getStats();
        setStats(dbStats);
      } else {
        // Mock stats para não logados
        setStats({
          total_petitions: 2,
          total_deadlines: 2,
          total_hearings: 2,
          active_deadlines: 2,
          upcoming_hearings: 2,
          total_tokens_used: 0
        });
      }
    } catch (err) {
      console.error('Erro ao carregar estatísticas:', err);
      setError('Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return {
    stats,
    loading,
    error,
    refresh: loadStats
  };
}

// Hook para migração
export function useMigration() {
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<any>(null);

  const migrate = useCallback(async () => {
    try {
      setIsMigrating(true);
      const result = await MigrationService.migrateFromLocalStorage();
      setMigrationResult(result);
      return result;
    } catch (err) {
      console.error('Erro na migração:', err);
      setMigrationResult({ success: false, message: 'Erro na migração' });
      return { success: false, message: 'Erro na migração' };
    } finally {
      setIsMigrating(false);
    }
  }, []);

  return {
    migrate,
    isMigrating,
    migrationResult
  };
}
