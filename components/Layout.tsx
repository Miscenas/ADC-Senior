
import React, { useState } from 'react';
import { Page, User } from '../types';
import { 
  MenuIcon, XIcon, ScalesIcon, MoonIcon, SunIcon, GridIcon, FileIcon, BookIcon, 
  MetadataIcon, CalcIcon, CalendarIcon, GlobeIcon, 
  CardIcon, UserIcon, LogoutIcon, PlusIcon, MoneyIcon, SparklesIcon, PenNibIcon, PlugIcon, BuildingIcon
} from './Icons';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  user: User | null;
  onLogout: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, setCurrentPage, user, onLogout, theme, onToggleTheme }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { id: Page.Dashboard, label: 'PAINEL DO ADVOGADO', icon: <GridIcon />, color: 'text-indigo-600', roles: ['user', 'admin'] },
    { id: Page.CreatePetition, label: 'NOVA PETIÇÃO', icon: <PenNibIcon />, color: 'text-indigo-600', roles: ['user', 'admin'] },
    { id: Page.MyPetitions, label: 'MINHAS PETIÇÕES', icon: <FileIcon />, color: 'text-amber-500', roles: ['user', 'admin'] },
    { id: Page.Jurisprudence, label: 'JURISPRUDÊNCIA', icon: <BookIcon />, color: 'text-blue-500', roles: ['user', 'admin'] },
    { id: Page.Legislation, label: 'LEGISLAÇÃO', icon: <ScalesIcon />, color: 'text-red-500', roles: ['user', 'admin'] },
    { id: Page.CNJMetadata, label: 'METADADOS CNJ', icon: <MetadataIcon />, color: 'text-slate-500', roles: ['user', 'admin'] },
    { id: Page.LaborCalc, label: 'CALC. TRABALHISTA', icon: <CalcIcon />, color: 'text-emerald-500', roles: ['user', 'admin'] },
    { id: Page.Deadlines, label: 'PRAZOS', icon: <CalendarIcon />, color: 'text-fuchsia-500', roles: ['user', 'admin'] },
    { id: Page.Hearings, label: 'AUDIÊNCIAS', icon: <CalendarIcon />, color: 'text-orange-500', roles: ['user', 'admin'] },
    { id: Page.Courts, label: 'TRIBUNAIS', icon: <BuildingIcon />, color: 'text-cyan-500', roles: ['user', 'admin'] },
    { id: Page.AdminPanel, label: 'GESTÃO ADMIN', icon: <SparklesIcon />, color: 'text-purple-600', roles: ['admin'] },
    { id: Page.Plan, label: 'PLANOS', icon: <MoneyIcon />, color: 'text-emerald-600', roles: ['user', 'admin'] },
    { id: Page.Profile, label: 'PERFIL', icon: <UserIcon />, color: 'text-slate-400', roles: ['user', 'admin'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role || 'user'));

  return (
    <div className="h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-hidden">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900 dark:text-white">Menu</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 text-slate-600 dark:text-slate-400">
            {isSidebarOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky md:top-0 inset-y-0 left-0 z-40
        w-[280px] bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        flex flex-col h-screen shadow-sm
      `}>
        {/* Logo e Nome - Sem Quebra de Linha */}
        <div className="flex items-center justify-between p-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="bg-[#5D5CFF] w-8 h-8 rounded-lg flex items-center justify-center text-white">
              <ScalesIcon className="w-5 h-5" />
            </div>
            <span className="font-black text-slate-900 dark:text-white text-sm uppercase tracking-tight">Advsenior ia</span>
          </div>
          <button 
            onClick={onToggleTheme}
            className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1 custom-scrollbar">
          {filteredNavItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-4 px-4 py-[14px] rounded-2xl transition-all duration-200
                  ${isActive 
                    ? 'bg-[#5D5CFF] text-white shadow-xl shadow-indigo-200 dark:shadow-indigo-900/30' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}
                `}
              >
                <div className={`${isActive ? 'text-white' : item.color}`}>
                  {React.cloneElement(item.icon as React.ReactElement, { className: "w-6 h-6" })}
                </div>
                <span className={`text-[11px] font-black tracking-wider ${isActive ? 'text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex-shrink-0">
          <div className="bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-3xl p-4 mb-4 flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-lg ${user?.role === 'admin' ? 'bg-purple-600' : 'bg-[#5D5CFF]'}`}>
              {user?.name?.[0] || 'U'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-black text-slate-900 dark:text-white truncate uppercase">{user?.name}</span>
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${user?.plan === 'premium' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                  {user?.role === 'admin' ? 'Administrador' : user?.plan === 'premium' ? 'Premium' : 'Gratuito'}
                </span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-slate-400 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            <LogoutIcon className="w-4 h-4" />
            <span className="text-[10px] font-black tracking-widest uppercase">Sair do Sistema</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/10 dark:bg-black/40 backdrop-blur-sm z-30 md:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content: CRITICAL CHANGE - Forced overflow-hidden and h-full flex column */}
      <main className="flex-1 h-screen overflow-hidden flex flex-col">
        <div className="flex-1 p-4 md:p-6 lg:p-10 xl:p-12 h-full">
          <div className="max-w-[1600px] mx-auto w-full h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
