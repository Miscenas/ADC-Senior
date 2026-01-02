import React, { useState, useEffect } from 'react';
import * as GoogleCalendar from '../services/googleCalendarService';
import * as DJEService from '../services/djeService';
import { DeadlineService, DatabaseDeadline } from '../services/databaseService';
import { CalendarIcon, PlusIcon, MailIcon, CheckIcon, BellIcon, ServerIcon, XIcon } from './Icons';

interface Deadline {
  id: string;
  title: string;
  processNumber: string;
  date: string;
  sendEmail: boolean;
  status: 'pending' | 'completed';
  googleEventId?: string;
  source?: 'manual' | 'DJE';
  tribunal?: string;
  dataPublicacao?: string;
}

const Deadlines: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLiabilityModal, setShowLiabilityModal] = useState(false);
  const [showDJEModal, setShowDJEModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [djeProcessNumber, setDjeProcessNumber] = useState('');
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [newDeadline, setNewDeadline] = useState<Partial<Deadline>>({
    title: '',
    processNumber: '',
    date: '',
    sendEmail: true
  });

  useEffect(() => {
    const initializeGoogleApis = async () => {
      try {
        await GoogleCalendar.initGoogleCalendar();
        setIsInitialized(true);
        const signedIn = GoogleCalendar.isSignedIn();
        setIsConnected(signedIn);
        if (signedIn) {
          setUserEmail('usuario@gmail.com');
          syncGoogleEvents();
        }
      } catch (error) {
        console.error('Erro ao inicializar Google APIs:', error);
      }
    };
    initializeGoogleApis();
  }, []);

  useEffect(() => {
    const hasSeenWarning = sessionStorage.getItem('seen_deadline_warning');
    if (!hasSeenWarning) {
      setShowLiabilityModal(true);
    }
    fetchSupabaseDeadlines();
  }, []);

  const fetchSupabaseDeadlines = async () => {
    try {
      setIsLoading(true);
      const data = await DeadlineService.getAll();
      const mappedDeadlines: Deadline[] = data.map((d: DatabaseDeadline) => ({
        id: d.id,
        title: d.title,
        processNumber: d.process_number || '',
        date: d.date,
        sendEmail: d.description?.includes('E-mail: Sim') || false,
        status: d.is_completed ? 'completed' : 'pending',
        tribunal: d.tribunal
      }));
      setDeadlines(mappedDeadlines);
    } catch (error) {
      console.error('Erro ao buscar prazos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const syncGoogleEvents = async () => {
    try {
      await GoogleCalendar.listCalendarEvents(20);
    } catch (error) {
      console.error('Erro ao sincronizar eventos:', error);
    }
  };

  const handleConnectGoogle = async () => {
    setIsLoading(true);
    try {
      if (!isInitialized) {
        alert('Aguarde a inicialização das APIs do Google...');
        return;
      }
      const success = await GoogleCalendar.signInWithGoogle();
      if (success) {
        setIsConnected(true);
        setUserEmail('usuario@gmail.com');
        syncGoogleEvents();
      }
    } catch (error) {
      console.error('Erro na conexão Google:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddDeadline = async () => {
    if (newDeadline.title && newDeadline.date) {
      const deadlineDateTime = new Date(newDeadline.date);
      deadlineDateTime.setHours(9, 0, 0, 0);

      try {
        setIsLoading(true);
        const dbDeadline = await DeadlineService.create({
          title: newDeadline.title,
          process_number: newDeadline.processNumber,
          date: newDeadline.date,
          type: 'processual',
          status: 'normal',
          is_completed: false,
          description: `E-mail: ${newDeadline.sendEmail ? 'Sim' : 'Não'}`
        });

        const deadline: Deadline = {
          id: dbDeadline.id,
          title: newDeadline.title,
          processNumber: newDeadline.processNumber || '',
          date: newDeadline.date,
          sendEmail: !!newDeadline.sendEmail,
          status: 'pending'
        };

        if (isConnected) {
          try {
            const eventId = await GoogleCalendar.createCalendarEvent({
              summary: `⚖️ ${newDeadline.title}`,
              description: `Prazo Processual\nProcesso: ${newDeadline.processNumber || 'N/A'}`,
              start: { dateTime: deadlineDateTime.toISOString(), timeZone: 'America/Sao_Paulo' },
              end: { dateTime: new Date(deadlineDateTime.getTime() + 3600000).toISOString(), timeZone: 'America/Sao_Paulo' },
              reminders: {
                useDefault: false,
                overrides: [{ method: 'email', minutes: 2880 }, { method: 'popup', minutes: 1440 }]
              }
            });
            if (eventId) deadline.googleEventId = eventId;
          } catch (e) {
            console.error('Erro Google Calendar:', e);
          }
        }

        setDeadlines([deadline, ...deadlines]);
        setShowAddModal(false);
        setNewDeadline({ title: '', processNumber: '', date: '', sendEmail: true });
        alert('Prazo cadastrado com sucesso!');
      } catch (error) {
        console.error('Erro ao salvar prazo:', error);
        alert('Erro ao salvar prazo.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleImportFromDJE = async () => {
    if (!djeProcessNumber.trim()) {
      alert('Por favor, informe o número do processo.');
      return;
    }

    setIsLoading(true);
    try {
      const djeDeadlines = await DJEService.importDJEPrazos(djeProcessNumber);
      if (djeDeadlines.length === 0) {
        alert('Nenhum prazo encontrado.');
        return;
      }

      for (const d of djeDeadlines) {
        await DeadlineService.create({
          title: d.title,
          process_number: d.processNumber,
          date: d.date,
          type: 'processual',
          status: 'normal',
          is_completed: false,
          description: 'Importado via DJE',
          tribunal: d.tribunal
        });
      }

      fetchSupabaseDeadlines();
      setShowDJEModal(false);
      setDjeProcessNumber('');
      alert(`${djeDeadlines.length} prazo(s) importado(s)!`);
    } catch (error) {
      console.error('Erro DJE:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      await DeadlineService.toggleCompleted(id, currentStatus === 'pending');
      fetchSupabaseDeadlines();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const getUrgencyColor = (dateStr: string) => {
    const today = new Date();
    const deadlineDate = new Date(dateStr);
    const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / 86400000);
    if (diffDays <= 2) return 'bg-red-500';
    if (diffDays <= 5) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  if (!isConnected) {
    return (
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center py-20 space-y-10">
        <div className="w-32 h-32 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl flex items-center justify-center relative border border-slate-100 dark:border-slate-800">
          <CalendarIcon className="w-16 h-16 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h2 className="text-4xl font-black uppercase text-center">Gestão de Prazos</h2>
        <button onClick={handleConnectGoogle} disabled={isLoading} className="bg-white dark:bg-slate-900 border-2 px-10 py-6 rounded-3xl shadow-xl flex items-center gap-4">
          <span className="font-black uppercase tracking-widest">{isLoading ? 'Conectando...' : 'Conectar Google Calendar'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-12 pb-20">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tight">Calendário de Prazos</h2>
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Sincronizado: {userEmail}</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setShowDJEModal(true)} className="bg-amber-500 text-white font-black text-xs uppercase px-8 py-5 rounded-[1.5rem] flex items-center gap-3">
            <ServerIcon className="w-5 h-5" /> Importar DJE
          </button>
          <button onClick={() => setShowAddModal(true)} className="bg-slate-900 dark:bg-indigo-600 text-white font-black text-xs uppercase px-10 py-5 rounded-[1.5rem] flex items-center gap-3">
            <PlusIcon className="w-5 h-5" /> Novo Prazo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden divide-y">
            {deadlines.length > 0 ? deadlines.map((d) => (
              <div key={d.id} className="p-8 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-between group">
                <div className="flex items-start gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center text-white shadow-lg ${getUrgencyColor(d.date)}`}>
                    <span className="text-[10px] font-black uppercase">{new Date(d.date).toLocaleDateString('pt-BR', { month: 'short' })}</span>
                    <span className="text-xl font-black">{new Date(d.date).getDate() + 1}</span>
                  </div>
                  <div className="space-y-1">
                    <h4 className={`text-lg font-black uppercase tracking-tight ${d.status === 'completed' ? 'line-through opacity-50' : ''}`}>{d.title}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{d.processNumber}</p>
                  </div>
                </div>
                <button onClick={() => handleToggleStatus(d.id, d.status)} className={`p-3 rounded-xl transition-all ${d.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-slate-50 text-slate-300'}`}>
                  <CheckIcon className="w-5 h-5" />
                </button>
              </div>
            )) : (
              <div className="p-20 text-center text-slate-400 uppercase font-black tracking-widest">Nenhum prazo encontrado</div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-indigo-600 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
            <BellIcon className="w-8 h-8 mb-6" />
            <h4 className="text-xl font-black uppercase">Alertas Ativos</h4>
            <p className="text-indigo-100 text-sm mt-2 opacity-80">Receba lembretes automáticos em seu e-mail e celular via Google Calendar.</p>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] p-10 space-y-10 border shadow-3xl">
            <h3 className="text-3xl font-black uppercase tracking-tight">Novo Prazo</h3>
            <div className="space-y-6">
              <input type="text" placeholder="Descrição" className="w-full px-8 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={newDeadline.title} onChange={e => setNewDeadline({ ...newDeadline, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-6">
                <input type="text" placeholder="Processo" className="w-full px-8 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={newDeadline.processNumber} onChange={e => setNewDeadline({ ...newDeadline, processNumber: e.target.value })} />
                <input type="date" className="w-full px-8 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={newDeadline.date} onChange={e => setNewDeadline({ ...newDeadline, date: e.target.value })} />
              </div>
              <label className="flex items-center gap-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] cursor-pointer">
                <input type="checkbox" checked={newDeadline.sendEmail} onChange={e => setNewDeadline({ ...newDeadline, sendEmail: e.target.checked })} className="w-6 h-6 rounded-xl border-slate-300" />
                <span className="font-black uppercase text-sm">Alertar por E-mail (48h antes)</span>
              </label>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-5 bg-slate-100 rounded-2xl font-black uppercase">Cancelar</button>
              <button onClick={handleAddDeadline} disabled={isLoading} className="flex-[2] py-5 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-black uppercase">{isLoading ? 'Salvando...' : 'Salvar Prazo'}</button>
            </div>
          </div>
        </div>
      )}

      {showDJEModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] p-10 space-y-10 border shadow-3xl">
            <h3 className="text-3xl font-black uppercase tracking-tight">Importar do DJE</h3>
            <input type="text" placeholder="Número do Processo" className="w-full px-8 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-bold" value={djeProcessNumber} onChange={e => setDjeProcessNumber(e.target.value)} />
            <div className="flex gap-4">
              <button onClick={() => setShowDJEModal(false)} className="flex-1 py-5 bg-slate-100 rounded-2xl font-black uppercase">Cancelar</button>
              <button onClick={handleImportFromDJE} disabled={isLoading} className="flex-[2] py-5 bg-amber-500 text-white rounded-2xl font-black uppercase">{isLoading ? 'Buscando...' : 'Importar Prazos'}</button>
            </div>
          </div>
        </div>
      )}

      {showLiabilityModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] p-8 border-2 border-amber-400 space-y-6">
            <h3 className="text-xl font-black uppercase text-center">Aviso Legal</h3>
            <p className="text-sm text-center">As consultas da Advsenior são auxiliares e não substituem os canais oficiais. A responsabilidade final pelos prazos é do advogado.</p>
            <button onClick={() => { sessionStorage.setItem('seen_deadline_warning', 'true'); setShowLiabilityModal(false); }} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase">Entendi e Concordo</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deadlines;
