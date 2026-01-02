import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { UserService } from '../services/databaseService';
import {
  SparklesIcon, UserIcon, MoneyIcon, FileIcon,
  MetadataIcon, GridIcon, MenuIcon, LockIcon,
  GlobeIcon, CheckIcon, ServerIcon, CalcIcon,
  TrashIcon, EditIcon, BanIcon, CrownIcon,
  TrendingUpIcon, ActivityIcon, DatabaseIcon,
  CreditCardIcon, AlertCircleIcon, ShieldIcon
} from './Icons';

interface AdminUser extends User {
  status: 'active' | 'suspended' | 'trial' | 'expired';
  lastLogin: string;
  createdAt: string;
  subscriptionEnds: string;
  consumption: number;
  tokenUsage: number;
  monthlyUsage: {
    petitions: number;
    tokens: number;
    aiCalls: number;
  };
  paymentMethod: string;
  billingCycle: 'monthly' | 'yearly';
}

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'usage' | 'billing' | 'data'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await UserService.listAllUsers();
      // Mapear dados do Supabase para a interface AdminUser
      const mappedUsers: AdminUser[] = data.map((u: any) => ({
        ...u,
        status: (u.status || 'active') as any,
        lastLogin: u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString('pt-BR') : 'Nunca',
        createdAt: new Date(u.created_at).toLocaleDateString('pt-BR'),
        subscriptionEnds: 'N/A', // Opcional: calcular ou vir de outra tabela
        monthlyUsage: {
          petitions: 0,
          tokens: u.tokenUsage || 0,
          aiCalls: u.consumption || 0
        },
        paymentMethod: 'N/A',
        billingCycle: 'monthly'
      }));
      setUsers(mappedUsers);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setIsLoading(false);
    }
  };


  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.oab?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Métricas gerais
  const metrics = [
    { label: 'Usuários Totais', value: users.length.toString(), icon: <UserIcon />, color: 'bg-blue-500' },
    { label: 'Usuários Ativos', value: users.filter(u => u.status === 'active').length.toString(), icon: <CheckIcon />, color: 'bg-emerald-500' },
    { label: 'Em Trial', value: users.filter(u => u.status === 'trial').length.toString(), icon: <CrownIcon />, color: 'bg-amber-500' },
    { label: 'Suspensos', value: users.filter(u => u.status === 'suspended').length.toString(), icon: <BanIcon />, color: 'bg-red-500' },
  ];

  // Métricas de uso
  const usageMetrics = [
    { label: 'Petições/Mês', value: users.reduce((acc, u) => acc + (u.monthlyUsage?.petitions || 0), 0).toString(), icon: <FileIcon />, color: 'bg-indigo-500' },
    { label: 'Tokens IA', value: (users.reduce((acc, u) => acc + (u.tokenUsage || 0), 0) / 1000).toFixed(1) + 'K', icon: <SparklesIcon />, color: 'bg-purple-500' },
    { label: 'Chamadas IA', value: users.reduce((acc, u) => acc + (u.consumption || 0), 0).toString(), icon: <ActivityIcon />, color: 'bg-orange-500' },
    { label: 'Receita Mensal', value: 'R$ ' + (users.filter(u => u.status === 'active' && u.plan === 'premium').length * 597).toLocaleString('pt-BR'), icon: <MoneyIcon />, color: 'bg-green-500' },
  ];

  const handleSuspendUser = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    try {
      await UserService.adminUpdateUser(userId, { status: newStatus });
      loadUsers();
    } catch (error) {
      alert('Erro ao atualizar status');
    }
  };

  const handleDeleteUser = (userId: string) => {
    console.log('Excluir usuário:', userId);
    // Implementar lógica de exclusão (Auth.admin delete requer service role no frontend ou edge function)
    alert('Exclusão de conta requer uso do Dashboard do Supabase por segurança.');
  };

  const handleUpdatePlan = async (userId: string, plan: string) => {
    try {
      await UserService.adminUpdateUser(userId, { plan });
      loadUsers();
    } catch (error) {
      alert('Erro ao atualizar plano');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700';
      case 'trial': return 'bg-amber-100 text-amber-700';
      case 'suspended': return 'bg-red-100 text-red-700';
      case 'expired': return 'bg-slate-100 text-slate-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'premium': return 'bg-indigo-100 text-indigo-700';
      case 'professional': return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };


  return (
    <div className="w-full h-full max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700 pb-20 overflow-y-auto custom-scrollbar px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6">
        <div>
          <h2 className="text-4xl font-black text-[#0B1120] dark:text-white uppercase tracking-tight">Painel Administrativo</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Gerenciamento completo do sistema e usuários</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar usuários..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all w-64"
            />
            <UserIcon className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 flex gap-1">
        {[
          { id: 'overview', label: 'Visão Geral', icon: <GridIcon /> },
          { id: 'users', label: 'Usuários', icon: <UserIcon /> },
          { id: 'usage', label: 'Uso da IA', icon: <SparklesIcon /> },
          { id: 'billing', label: 'Faturamento', icon: <CreditCardIcon /> },
          { id: 'data', label: 'Dados', icon: <DatabaseIcon /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <div key={index} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{metric.label}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{metric.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${metric.color} rounded-xl flex items-center justify-center text-white`}>
                    {metric.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Usage Metrics */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Métricas de Uso</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {usageMetrics.map((metric, index) => (
                <div key={index} className="text-center">
                  <div className={`w-16 h-16 ${metric.color} rounded-2xl flex items-center justify-center text-white mx-auto mb-3`}>
                    {metric.icon}
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{metric.value}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Gerenciamento de Usuários</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="text-left p-4 text-sm font-medium text-slate-700 dark:text-slate-300">Usuário</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-700 dark:text-slate-300">OAB</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-700 dark:text-slate-300">Plano</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-700 dark:text-slate-300">Status</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-700 dark:text-slate-300">Uso Mensal</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-700 dark:text-slate-300">Ações</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-20 text-center">
                      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="mt-4 text-slate-500 font-medium">Carregando usuários reais...</p>
                    </td>
                  </tr>
                ) : filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                          <UserIcon className="w-5 h-5 text-slate-500" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                          <p className="text-sm text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-slate-600 dark:text-slate-400">{user.oab || 'N/A'}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPlanColor(user.plan)}`}>
                        {user.plan?.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                        {user.status === 'active' ? 'Ativo' :
                          user.status === 'trial' ? 'Trial' :
                            user.status === 'suspended' ? 'Suspenso' : 'Expirado'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        <p className="text-slate-600">{user.monthlyUsage.petitions} petições</p>
                        <p className="text-slate-500">{(user.monthlyUsage.tokens / 1000).toFixed(0)}K tokens</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdatePlan(user.id, user.plan === 'premium' ? 'free' : 'premium')}
                          className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                          title={user.plan === 'premium' ? 'Rebaixar para Free' : 'Mudar para Premium'}
                        >
                          <CrownIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSuspendUser(user.id, user.status)}
                          className="p-2 text-slate-400 hover:text-amber-600 transition-colors"
                          title={user.status === 'suspended' ? 'Reativar' : 'Suspender'}
                        >
                          <BanIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
                              handleDeleteUser(user.id);
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                          title="Excluir usuário"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Usage Tab */}
      {activeTab === 'usage' && (
        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Análise de Uso da IA</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h4 className="text-md font-medium text-slate-700 dark:text-slate-300 mb-4">Top Usuários por Tokens</h4>
                <div className="space-y-3">
                  {users
                    .sort((a, b) => (b.tokenUsage || 0) - (a.tokenUsage || 0))
                    .slice(0, 5)
                    .map((user, index) => (
                      <div key={user.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                          <p className="text-sm text-slate-500">{user.email}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-indigo-600">{(user.monthlyUsage.tokens / 1000).toFixed(0)}K</p>
                          <p className="text-xs text-slate-500">tokens</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
              <div>
                <h4 className="text-md font-medium text-slate-700 dark:text-slate-300 mb-4">Distribuição por Plano</h4>
                <div className="space-y-3">
                  {['premium', 'free'].map((plan) => {
                    const count = users.filter(u => u.plan === plan).length;
                    const percentage = users.length > 0 ? (count / users.length * 100).toFixed(1) : '0';
                    return (
                      <div key={plan} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white capitalize">{plan}</p>
                          <p className="text-sm text-slate-500">{count} usuários</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-indigo-600">{percentage}%</p>
                          <p className="text-xs text-slate-500">do total</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Billing Tab */}
      {activeTab === 'billing' && (
        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Faturamento e Assinaturas</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-6 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <h4 className="font-medium text-emerald-800 dark:text-emerald-200 mb-2">Receita Mensal</h4>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  R$ {(users.filter(u => u.status === 'active' && u.plan === 'premium').length * 597).toLocaleString('pt-BR')}
                </p>
                <p className="text-sm text-emerald-600 dark:text-emerald-400">Usuários ativos</p>
              </div>
              <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Taxa de Conversão</h4>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">68%</p>
                <p className="text-sm text-blue-600 dark:text-blue-400">Trial → Premium</p>
              </div>
              <div className="p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-2">Churn Rate</h4>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">12%</p>
                <p className="text-sm text-amber-600 dark:text-amber-400">Mensal</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Tab */}
      {activeTab === 'data' && (
        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Gerenciamento de Dados</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h4 className="text-md font-medium text-slate-700 dark:text-slate-300 mb-4">Armazenamento</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Petições Geradas</p>
                      <p className="text-sm text-slate-500">Total no sistema</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">18.9K</p>
                      <p className="text-xs text-slate-500">documentos</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">Tokens Processados</p>
                      <p className="text-sm text-slate-500">Este mês</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">1.2B</p>
                      <p className="text-xs text-slate-500">tokens</p>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-md font-medium text-slate-700 dark:text-slate-300 mb-4">Backup e Segurança</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <ShieldIcon className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="font-medium text-emerald-800 dark:text-emerald-200">Backup Automático</p>
                        <p className="text-sm text-emerald-600 dark:text-emerald-400">Diário</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-600 text-white rounded-full text-xs font-medium">Ativo</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <DatabaseIcon className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-800 dark:text-blue-200">Criptografia</p>
                        <p className="text-sm text-blue-600 dark:text-blue-400">AES-256</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-medium">Ativo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
