import { createClient } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { PetitionFormData, Party } from '../types';

export interface DatabasePetition {
  id: string;
  user_id: string;
  title: string;
  content: string;
  status: 'draft' | 'completed' | 'filed';
  document_category?: string;
  area?: string;
  action_type?: string;
  court?: string;
  parties: any[];
  mode?: string;
  represented_party?: string;
  facts?: string;
  requests?: string;
  tone?: string;
  theses?: string[];
  reference_content?: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseDeadline {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  date: string;
  days_left: number;
  type: 'processual' | 'diligencia';
  status: 'urgent' | 'normal' | 'expired';
  process_number?: string;
  tribunal?: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface DatabaseHearing {
  id: string;
  user_id: string;
  case_number?: string;
  case_title: string;
  date: string;
  time?: string;
  type: 'presencial' | 'virtual';
  location?: string;
  judge?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'postponed';
  tribunal?: string;
  vara?: string;
  parties: any[];
  observations?: string;
  dje_publication_id?: string;
  created_at: string;
  updated_at: string;
}

export interface UsageLog {
  id: string;
  user_id: string;
  action: string;
  tokens_used: number;
  metadata: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

// Serviço de Petições
export class PetitionService {
  static async getAll() {
    const { data, error } = await supabase
      .from('petitions')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async getById(id: string) {
    const { data, error } = await supabase
      .from('petitions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  static async create(petition: Partial<DatabasePetition>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    // Sanitizar ID: se não for UUID válido, remover para deixar o banco gerar
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const petitionToInsert = { ...petition, user_id: user.id };
    if (petitionToInsert.id && !uuidRegex.test(petitionToInsert.id)) {
      delete petitionToInsert.id;
    }

    const { data, error } = await supabase
      .from('petitions')
      .insert([petitionToInsert])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async update(id: string, updates: Partial<DatabasePetition>) {
    const { data, error } = await supabase
      .from('petitions')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async delete(id: string) {
    const { error } = await supabase
      .from('petitions')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  static async migrateFromLocalStorage(petitions: PetitionFormData[]) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const isValidUUID = (str: string) => uuidRegex.test(str);

    const migratedPetitions = petitions.map(p => {
      const petitionData: any = {
        title: `${p.actionType || p.documentCategory || 'Petição'} - ${p.activeParties?.[0]?.name || 'Polo Ativo'}`,
        content: p.generatedContent || '',
        status: p.status === 'generated' ? 'completed' : (p.status === 'filed' ? 'filed' : 'draft'),
        document_category: p.documentCategory,
        area: p.area,
        action_type: p.actionType,
        court: p.court,
        mode: p.mode,
        represented_party: p.representedParty,
        facts: p.facts,
        requests: p.requests,
        tone: p.tone,
        theses: p.theses,
        reference_content: p.referenceContent,
        parties: [
          ...(p.activeParties || []).map(part => ({ ...part, type: 'ativa' })),
          ...(p.passiveParties || []).map(part => ({ ...part, type: 'passiva' }))
        ],
        user_id: user.id,
        created_at: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString()
      };

      // Só incluir o ID se for um UUID válido, senão deixar o banco gerar
      if (p.id && isValidUUID(p.id)) {
        petitionData.id = p.id;
      }

      return petitionData;
    });

    const { data, error } = await supabase
      .from('petitions')
      .insert(migratedPetitions)
      .select();

    if (error) throw error;
    return data;
  }
}

// Serviço de Prazos
export class DeadlineService {
  static async getAll() {
    const { data, error } = await supabase
      .from('deadlines')
      .select('*')
      .order('date', { ascending: true });

    if (error) throw error;
    return data;
  }

  static async create(deadline: Partial<DatabaseDeadline>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
      .from('deadlines')
      .insert([{ ...deadline, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async update(id: string, updates: Partial<DatabaseDeadline>) {
    const { data, error } = await supabase
      .from('deadlines')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async toggleCompleted(id: string, isCompleted: boolean) {
    const { data, error } = await supabase
      .from('deadlines')
      .update({ is_completed: isCompleted, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// Serviço de Audiências
export class HearingService {
  static async getAll() {
    const { data, error } = await supabase
      .from('hearings')
      .select('*')
      .order('date', { ascending: true });

    if (error) throw error;
    return data;
  }

  static async create(hearing: Partial<DatabaseHearing>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    const { data, error } = await supabase
      .from('hearings')
      .insert([{ ...hearing, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateStatus(id: string, status: DatabaseHearing['status']) {
    const { data, error } = await supabase
      .from('hearings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// Serviço de Logs de Uso
export class UsageLogService {
  static async log(action: string, tokensUsed: number = 0, metadata: any = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('usage_logs').insert([{
        user_id: user.id,
        action,
        tokens_used: tokensUsed,
        metadata
      }]);
    } catch (e) {
      console.error('Erro ao registrar log:', e);
    }
  }
}

// Serviço de Dashboard
export class DashboardService {
  static async getStats() {
    const { data, error } = await supabase
      .from('user_dashboard')
      .select('*')
      .single();

    // Fallback if view doesn't exist yet
    if (error) {
      console.warn('Dashboard view fallback:', error);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const [petitions, deadlines, hearings] = await Promise.all([
        supabase.from('petitions').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('deadlines').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('hearings').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
      ]);

      return {
        total_petitions: petitions.count || 0,
        total_deadlines: deadlines.count || 0,
        total_hearings: hearings.count || 0,
        active_deadlines: deadlines.count || 0,
        upcoming_hearings: hearings.count || 0,
        total_tokens_used: 0
      };
    }

    return data;
  }

  static async getRecentActivity(limit: number = 5) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const userId = user.id;

    // Buscar petições recentes
    const { data: petitions } = await supabase
      .from('petitions')
      .select('id, title, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    // Buscar prazos recentes
    const { data: deadlines } = await supabase
      .from('deadlines')
      .select('id, title, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    // Buscar audiências recentes
    const { data: hearings } = await supabase
      .from('hearings')
      .select('id, case_title, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    // Combinar e adicionar tipo, depois ordenar
    const allActivity = [
      ...(petitions || []).map(p => ({ ...p, type: 'petitions' })),
      ...(deadlines || []).map(d => ({ ...d, type: 'deadlines' })),
      ...(hearings || []).map(h => ({
        id: h.id,
        title: h.case_title,
        status: h.status,
        created_at: h.created_at,
        type: 'hearings'
      }))
    ];

    return allActivity
      .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);
  }
}

// Serviço de Migração
export class MigrationService {
  static async migrateFromLocalStorage() {
    try {
      // Migrar petições
      const savedPetitions = localStorage.getItem('advsenior-petitions');
      if (savedPetitions) {
        const petitions = JSON.parse(savedPetitions);
        await PetitionService.migrateFromLocalStorage(petitions);
        localStorage.removeItem('advsenior-petitions');
      }

      // Migrar tema
      const theme = localStorage.getItem('jurispet-theme');
      if (theme) {
        // Tema é gerido localmente ou sincronizado se houver perfil
        console.log('Tema encontrado no localStorage:', theme);
      }
    } catch (e) {
      console.error('Erro na migração:', e);
    }
  }
}
// Serviço de Uso (Tokens e IA)
export class UsageService {
  static async logAction(action: string, tokens: number = 0, metadata: any = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('usage_logs').insert([{
        user_id: user.id,
        action,
        tokens_used: tokens,
        metadata,
        user_agent: window.navigator.userAgent
      }]);
    } catch (e) {
      console.error('Erro ao logar uso:', e);
    }
  }
}

// Serviço de Usuários (Perfil)
export class UserService {
  static async updateProfile(updates: {
    name?: string;
    oab_number?: string;
    oab_state?: string;
    defaultStyle?: string;
  }) {
    const { data, error } = await supabase.auth.updateUser({
      data: {
        name: updates.name,
        oab_number: updates.oab_number,
        oab_state: updates.oab_state,
        oab: updates.oab_number && updates.oab_state ? `${updates.oab_number}/${updates.oab_state}` : undefined,
        defaultStyle: updates.defaultStyle
      }
    });

    if (error) throw error;
    return data;
  }

  static async listAllUsers() {
    const { data, error } = await supabase
      .from('admin_users_view')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async adminUpdateUser(userId: string, updates: any) {
    const { error } = await supabase.rpc('admin_update_user_metadata', {
      p_user_id: userId,
      p_updates: updates
    });

    if (error) throw error;
    return true;
  }
}
