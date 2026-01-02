import React, { useState, useEffect } from 'react';
import { CalendarIcon, ClockIcon, MapPinIcon, UserIcon, AlertCircleIcon, CheckIcon, RefreshIcon, PlusIcon, FilterIcon, VideoIcon, BuildingIcon, XIcon } from './Icons';
import { HearingService, DatabaseHearing } from '../services/databaseService';
import { supabase } from '../services/supabase';
import * as DJEService from '../services/djeService';

const Hearings: React.FC = () => {
  const [hearings, setHearings] = useState<DatabaseHearing[]>([]);
  const [filteredHearings, setFilteredHearings] = useState<DatabaseHearing[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTribunal, setFilterTribunal] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [djeConnected, setDjeConnected] = useState(false);

  // Form state for new hearing
  const [newHearing, setNewHearing] = useState<Partial<DatabaseHearing>>({
    case_title: '',
    case_number: '',
    date: '',
    time: '',
    type: 'presencial',
    location: '',
    judge: '',
    tribunal: '',
    vara: '',
    status: 'scheduled'
  });

  useEffect(() => {
    fetchHearings();
  }, []);

  const fetchHearings = async () => {
    setIsLoading(true);
    try {
      const data = await HearingService.getAll();
      setHearings(data as DatabaseHearing[]);
      setFilteredHearings(data as DatabaseHearing[]);
    } catch (error) {
      console.error('Erro ao buscar audiências:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let filtered = hearings;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(h => h.status === filterStatus);
    }

    if (filterTribunal !== 'all') {
      filtered = filtered.filter(h => h.tribunal === filterTribunal);
    }

    if (searchTerm) {
      filtered = filtered.filter(h =>
        (h.case_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.case_title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredHearings(filtered);
  }, [hearings, filterStatus, filterTribunal, searchTerm]);

  const handleCreateHearing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHearing.case_title || !newHearing.date) {
      alert('Por favor, preencha o título e a data da audiência.');
      return;
    }

    try {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Usuário não autenticado. Por favor, faça login.');
        return;
      }

      await HearingService.create({
        case_title: newHearing.case_title,
        case_number: newHearing.case_number || '',
        date: newHearing.date,
        time: newHearing.time || '',
        type: (newHearing.type as 'presencial' | 'virtual') || 'presencial',
        location: newHearing.location || '',
        judge: newHearing.judge || '',
        tribunal: newHearing.tribunal || '',
        vara: newHearing.vara || '',
        status: 'scheduled',
        parties: [],
        observations: ''
      });

      setShowAddModal(false);
      setNewHearing({
        case_title: '',
        case_number: '',
        date: '',
        time: '',
        type: 'presencial',
        location: '',
        judge: '',
        tribunal: '',
        vara: '',
        status: 'scheduled'
      });
      fetchHearings();
      alert('Audiência cadastrada com sucesso!');
    } catch (error) {
      console.error('Erro ao cadastrar audiência:', error);
      alert('Erro ao cadastrar audiência.');
    } finally {
      setIsLoading(false);
    }
  };

  const syncWithDJE = async () => {
    setIsLoading(true);
    try {
      // Importa audiências de um processo exemplo (vindo do mock no djeService)
      const mockProcess = '2024.002.345678-9';
      const foundHearings = await DJEService.importDJEHearings(mockProcess);

      if (foundHearings.length === 0) {
        alert('Nenhuma nova audiência encontrada para o processo padrão.');
        return;
      }

      // Salva no Supabase cada audiência encontrada
      let count = 0;
      for (const h of foundHearings) {
        await HearingService.create(h);
        count++;
      }

      setDjeConnected(true);
      fetchHearings();
      alert(`${count} audiência(s) importada(s) do DJE com sucesso!`);
    } catch (error) {
      console.error('Erro ao sincronizar com DJE:', error);
      alert('Erro na sincronização com DJE.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'postponed': return 'bg-amber-100 text-amber-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Agendada';
      case 'completed': return 'Realizada';
      case 'cancelled': return 'Cancelada';
      case 'postponed': return 'Adiada';
      default: return status;
    }
  };

  const HearingCard = ({ hearing }: { hearing: DatabaseHearing }) => (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(hearing.status)}`}>
              {getStatusText(hearing.status)}
            </span>
            <div className="flex items-center gap-1 text-slate-500">
              {hearing.type === 'virtual' ? <VideoIcon className="w-4 h-4" /> : <BuildingIcon className="w-4 h-4" />}
              <span className="text-xs">{hearing.type === 'virtual' ? 'Virtual' : 'Presencial'}</span>
            </div>
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white mb-1">{hearing.case_title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{hearing.case_number || 'N/A'}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {new Date(hearing.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
          </div>
          <div className="text-sm text-slate-500">{hearing.time || '--:--'}</div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <MapPinIcon className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700 dark:text-slate-300">{hearing.location || 'Local não definido'}</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <UserIcon className="w-4 h-4 text-slate-400" />
          <span className="text-slate-700 dark:text-slate-300">{hearing.judge || 'Magistrado não definido'}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>{hearing.tribunal || 'Tribunal ND'} - {hearing.vara || 'Vara ND'}</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors" title="Editar">
              <CalendarIcon className="w-4 h-4" />
            </button>
            <button
              className="p-2 text-slate-400 hover:text-green-600 transition-colors"
              title="Marcar como realizada"
              onClick={async () => {
                try {
                  await HearingService.updateStatus(hearing.id, 'completed');
                  fetchHearings();
                } catch (error) {
                  alert('Erro ao atualizar status.');
                }
              }}
            >
              <CheckIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full max-w-[1400px] mx-auto space-y-8 animate-in fade-in duration-700 pb-20 overflow-y-auto custom-scrollbar px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6">
        <div>
          <h2 className="text-4xl font-black text-[#0B1120] dark:text-white uppercase tracking-tight">Controle de Audiências</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Gerencie suas audiências com integração ao banco de dados</p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={syncWithDJE}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <RefreshIcon className="w-4 h-4" />
            {djeConnected ? 'Sincronizar DJE' : 'Conectar DJE'}
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all"
          >
            <PlusIcon className="w-4 h-4" />
            Nova Audiência
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar por número ou título..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 dark:bg-slate-800"
              />
              <FilterIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 dark:bg-slate-800"
          >
            <option value="all">Todos os Status</option>
            <option value="scheduled">Agendadas</option>
            <option value="completed">Realizadas</option>
            <option value="cancelled">Canceladas</option>
            <option value="postponed">Adiadas</option>
          </select>

          <select
            value={filterTribunal}
            onChange={(e) => setFilterTribunal(e.target.value)}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-500 dark:bg-slate-800"
          >
            <option value="all">Todos os Tribunais</option>
            <option value="TJSP">TJSP</option>
            <option value="TRT2">TRT2</option>
            <option value="TJRJ">TJRJ</option>
          </select>
        </div>
      </div>

      {isLoading && hearings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-500">Carregando audiências...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHearings.length > 0 ? (
            filteredHearings.map(hearing => (
              <div key={hearing.id}>
                <HearingCard hearing={hearing} />
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <CalendarIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 dark:text-slate-400">Nenhuma audiência encontrada</p>
            </div>
          )}
        </div>
      )}

      {/* MODAL DE CADASTRO DE AUDIÊNCIA */}
      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Nova Audiência</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <XIcon className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateHearing} className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Título da Causa</label>
                  <input
                    type="text"
                    required
                    value={newHearing.case_title}
                    onChange={e => setNewHearing({ ...newHearing, case_title: e.target.value })}
                    placeholder="Ex: Alimentos vs Silva"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Número do Processo</label>
                  <input
                    type="text"
                    value={newHearing.case_number}
                    onChange={e => setNewHearing({ ...newHearing, case_number: e.target.value })}
                    placeholder="0000000-00.0000.0.00.0000"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Data</label>
                  <input
                    type="date"
                    required
                    value={newHearing.date}
                    onChange={e => setNewHearing({ ...newHearing, date: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Horário</label>
                  <input
                    type="time"
                    value={newHearing.time}
                    onChange={e => setNewHearing({ ...newHearing, time: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipo</label>
                  <select
                    value={newHearing.type}
                    onChange={e => setNewHearing({ ...newHearing, type: e.target.value as any })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none text-slate-800 dark:text-slate-100"
                  >
                    <option value="presencial">Presencial</option>
                    <option value="virtual">Virtual</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tribunal</label>
                  <input
                    type="text"
                    value={newHearing.tribunal}
                    onChange={e => setNewHearing({ ...newHearing, tribunal: e.target.value })}
                    placeholder="Ex: TJSP"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Local / Link</label>
                <input
                  type="text"
                  value={newHearing.location}
                  onChange={e => setNewHearing({ ...newHearing, location: e.target.value })}
                  placeholder="Fórum ou Link da Reunião"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent focus:border-indigo-500 rounded-xl outline-none text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 rounded-xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-[2] py-4 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Salvando...' : 'Cadastrar Audiência'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Hearings;
