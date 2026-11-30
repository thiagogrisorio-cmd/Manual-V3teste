import React, { useState } from 'react';
import { LayoutDashboard, Building2, Briefcase, BarChart3, Users, ChevronLeft, LogOut, Settings, ChevronDown, FileText, FileJson, Bell, Download, Clock, ClipboardList, UserCog, DollarSign, Home, LayoutGrid, CheckSquare, Wrench, Info } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeToggle } from './ThemeToggle';

interface WorkspaceSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: { name: string; avatar?: string } | null;
  onLogout: () => void;
  onGoToWorkspace: () => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

const menuItems = [
  { id: 'workspace', label: 'Workspace', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clients', label: 'Expositores', icon: Building2 },
  { id: 'providers', label: 'Prestadores', icon: Briefcase },
  { id: 'notifications', label: 'Notificações', icon: Bell },
  { id: 'financial', label: 'Financeiro', icon: DollarSign },
  { id: 'reports', label: 'Relatórios e Estatísticas', icon: BarChart3 },
  { id: 'users', label: 'Usuários', icon: UserCog },
];

const advancedSettingsItems = [
  { id: 'settings-advanced-formularios', label: 'Formulários / Credenciais', icon: FileJson },
  { id: 'settings-advanced-cargos', label: 'Cargos de Credenciais', icon: Users },
  { id: 'settings-advanced-comunicados', label: 'Notificações', icon: Bell },
  { id: 'settings-advanced-downloads', label: 'Downloads', icon: Download },
  { id: 'settings-advanced-agenda', label: 'Agenda', icon: Clock },
  { id: 'settings-advanced-modelos', label: 'Modelos de Credenciais', icon: ClipboardList },
  { id: 'settings-advanced-onboarding', label: 'Onboarding', icon: LayoutGrid },
  { id: 'settings-advanced-layout', label: 'Layout do Menu', icon: LayoutGrid },
  { id: 'settings-advanced-tutorial', label: 'Configuração do Tutorial', icon: Info },
  { id: 'settings-advanced-tarefas', label: 'Tarefas', icon: CheckSquare },
  { id: 'settings-advanced-servicos', label: 'Serviços Oficiais', icon: Wrench },
];

const basicSettingsItems = [
  { id: 'settings-basic-iniciais', label: 'Iniciais', icon: FileText },
  { id: 'settings-basic-temas', label: 'Temas e Imagens', icon: FileText },
  { id: 'settings-basic-textos', label: 'Textos', icon: FileText },
  { id: 'settings-basic-contrato', label: 'Itens para contrato', icon: FileText },
];

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({ activeTab, setActiveTab, user, onLogout, onGoToWorkspace, theme, setTheme }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(activeTab.startsWith('settings'));
  const [isBasicExpanded, setIsBasicExpanded] = useState(activeTab.startsWith('settings-basic'));
  const [isAdvancedExpanded, setIsAdvancedExpanded] = useState(activeTab.startsWith('settings-advanced'));
  const [isAuthExpanded, setIsAuthExpanded] = useState(activeTab.startsWith('authorizations'));
  const [isProvidersExpanded, setIsProvidersExpanded] = useState(activeTab.startsWith('providers'));
  const isDark = theme === 'dark';

  return (
    <aside className={cn(
      "transition-all duration-300 flex flex-col h-screen sticky top-0 shadow-2xl shrink-0 z-40 border-r",
      isCollapsed ? "w-20" : "w-64",
      isDark 
        ? "bg-black text-zinc-300 border-zinc-900" 
        : "bg-white text-slate-600 border-slate-200/80"
    )}>
      {/* Brand Header */}
      <div className={cn(
        "p-6 flex items-center justify-center relative border-b",
        isDark ? "border-zinc-900/60" : "border-slate-100"
      )}>
        <div className="flex items-center justify-center w-full">
           <div className={cn("transition-all duration-300", isCollapsed ? "w-12 h-6" : "w-32 h-12")}>
              <svg viewBox="0 0 100 40" className="w-full h-full">
                <path d="M10 30 Q 25 10 40 30 T 70 30" fill="none" stroke="#00D26A" strokeWidth="4" />
                <text x="10" y="35" fontFamily="Montserrat" fontWeight="bold" fontSize="24" fill={isDark ? "#ffffff" : "#0f172a"}>euVou</text>
              </svg>
           </div>
        </div>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "absolute -right-3 top-10 border rounded-full p-1 transition-colors shadow-lg",
            isDark 
              ? "bg-zinc-950 border-zinc-900 text-slate-400 hover:text-white" 
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
          )}
        >
          <ChevronLeft className={cn("w-4 h-4 transition-transform", isCollapsed && "rotate-180")} />
        </button>
      </div>

      {/* User Profile Info section */}
      <div className={cn(
        "px-4 py-6 flex flex-col items-center border-b",
        isDark ? "border-zinc-900/60 bg-zinc-950/40" : "border-slate-100 bg-slate-50/40"
      )}>
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-3 overflow-hidden border-2",
          isDark ? "bg-zinc-900 border-zinc-800" : "bg-slate-100 border-slate-200"
        )}>
          {user?.avatar ? (
            <img src={user.avatar} alt={user?.name || 'User'} className="w-full h-full object-cover" />
          ) : (
            <Users className="w-8 h-8 text-slate-400" />
          )}
        </div>
        {!isCollapsed && (
          <div className="text-center">
            <p className={cn(
              "font-bold text-sm tracking-wide",
              isDark ? "text-white" : "text-slate-800"
            )}>{user?.name?.toUpperCase() || 'JOHN DON'}</p>
            <p className="text-xs text-slate-400 mt-0.5">Organizador</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const isItemActive = activeTab === item.id || (item.id === 'providers' && activeTab === 'providers-projects');
          const showSubmenu = item.id === 'reports';

          return (
            <React.Fragment key={item.id}>
              <button
                onClick={() => {
                  if (item.id === 'workspace') {
                    onGoToWorkspace();
                  } else if (item.id === 'providers') {
                    setIsProvidersExpanded(!isProvidersExpanded);
                    setActiveTab('providers');
                  } else {
                    setActiveTab(item.id);
                    if (item.id !== 'settings') setIsSettingsExpanded(false);
                    setIsAuthExpanded(false);
                  }
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative text-left",
                  isItemActive 
                    ? isDark 
                      ? "bg-zinc-900/70 text-white font-semibold shadow-inner" 
                      : "bg-slate-100 text-slate-950 font-semibold shadow-inner"
                    : isDark 
                      ? "text-slate-400 hover:bg-zinc-900/40 hover:text-white font-medium" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium"
                )}
              >
                {isItemActive && (
                  <div className="absolute left-0 top-3 bottom-3 w-1 bg-[#00D26A] rounded-r-full" />
                )}
                <item.icon className={cn(
                  "w-4 h-4",
                  isItemActive 
                    ? isDark ? "text-white" : "text-slate-900" 
                    : isDark ? "text-slate-400 group-hover:text-slate-200" : "text-slate-400 group-hover:text-slate-600"
                )} />
                {!isCollapsed && <span className="flex-1 text-left leading-tight text-[13px] tracking-wide">{item.label}</span>}
                {item.id === 'providers' && !isCollapsed && (
                  <ChevronDown className={cn("w-3 h-3 transition-transform", isProvidersExpanded && "rotate-180")} />
                )}
              </button>

              {/* Submenu de Prestadores */}
              {item.id === 'providers' && (
                <AnimatePresence>
                  {isProvidersExpanded && !isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden pl-4 space-y-1"
                    >
                      <button
                        onClick={() => setActiveTab('providers')}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer",
                          activeTab === 'providers' 
                            ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/80" 
                            : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                        )}
                      >
                        <span className="text-left flex-1">• Lista de Prestadores</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('providers-projects')}
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer",
                          activeTab === 'providers-projects' 
                            ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/80" 
                            : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                        )}
                      >
                        <span className="text-left flex-1">• Projetos</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              {/* Submenu de Autorizações */}
              {showSubmenu && (
                <div className="space-y-1">
                  <button
                    onClick={() => setIsAuthExpanded(!isAuthExpanded)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative text-left",
                      activeTab.startsWith('authorizations') 
                        ? isDark ? "bg-zinc-900/50 text-white font-semibold" : "bg-slate-100 text-slate-950 font-semibold"
                        : isDark ? "text-slate-400 hover:bg-zinc-900/40 hover:text-white font-medium" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    )}
                  >
                    {activeTab.startsWith('authorizations') && (
                      <div className="absolute left-0 top-3 bottom-3 w-1 bg-[#00D26A] rounded-r-full" />
                    )}
                    <Users className={cn(
                      "w-4 h-4",
                      activeTab.startsWith('authorizations') 
                        ? isDark ? "text-white" : "text-slate-900" 
                        : isDark ? "text-slate-400 group-hover:text-slate-200" : "text-slate-400 group-hover:text-slate-600"
                    )} />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left leading-tight text-[13px] tracking-wide">Autorizações</span>
                        <ChevronDown className={cn("w-3 h-3 transition-transform", isAuthExpanded && "rotate-180")} />
                      </>
                    )}
                  </button>

                  <AnimatePresence>
                    {isAuthExpanded && !isCollapsed && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden pl-4 space-y-1"
                      >
                        <button
                          onClick={() => setActiveTab('authorizations-credentials')}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left",
                            activeTab === 'authorizations-credentials' 
                              ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/80" 
                              : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                          )}
                        >
                          <span className="text-left flex-1">• Credenciais</span>
                        </button>

                        <button
                          onClick={() => setActiveTab('authorizations-forms')}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left",
                            activeTab === 'authorizations-forms' 
                              ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/80" 
                              : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                          )}
                        >
                          <span className="text-left flex-1">• Formulários</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Settings Accordion */}
        <div className="space-y-1">
          <button
            onClick={() => setIsSettingsExpanded(!isSettingsExpanded)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative text-left",
              activeTab.startsWith('settings') 
                ? isDark ? "bg-zinc-900/70 text-white font-semibold" : "bg-slate-100 text-slate-950 font-semibold" 
                : isDark ? "text-slate-400 hover:bg-zinc-900/40 hover:text-white font-medium" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium"
            )}
          >
            {activeTab.startsWith('settings') && (
              <div className="absolute left-0 top-3 bottom-3 w-1 bg-[#00D26A] rounded-r-full" />
            )}
            <Settings className={cn(
              "w-4 h-4",
              activeTab.startsWith('settings') ? isDark ? "text-white" : "text-slate-900" : isDark ? "text-slate-400 group-hover:text-slate-200" : "text-slate-400 group-hover:text-slate-600"
            )} />
            {!isCollapsed && (
              <>
                <span className="flex-1 text-left leading-tight text-[13px] tracking-wide">Configurações</span>
                <ChevronDown className={cn("w-3 h-3 transition-transform", isSettingsExpanded && "rotate-180")} />
              </>
            )}
          </button>

          <AnimatePresence>
            {isSettingsExpanded && !isCollapsed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden pl-4 space-y-1"
              >
                <div className="space-y-1">
                  <button
                    onClick={() => setActiveTab('settings-tracking')}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left",
                      activeTab === 'settings-tracking' 
                        ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/85" 
                        : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                    )}
                  >
                    <BarChart3 size={14} className="shrink-0" />
                    <span className="text-left flex-1">Acompanhamento</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsBasicExpanded(!isBasicExpanded);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left",
                      activeTab.startsWith('settings-basic') 
                        ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/85" 
                        : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                    )}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <FileText size={14} className="shrink-0" />
                      <span className="text-left">Configurações Básicas</span>
                    </div>
                    <ChevronDown size={12} className={cn("shrink-0 transition-transform", isBasicExpanded && "rotate-180")} />
                  </button>

                  <AnimatePresence>
                    {isBasicExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden pl-6 space-y-1"
                      >
                        {basicSettingsItems.map(subItem => (
                          <button
                            key={subItem.id}
                            onClick={() => setActiveTab(subItem.id)}
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-[11px] font-semibold transition-all text-left",
                              activeTab === subItem.id 
                                ? isDark ? "text-[#00D26A] bg-zinc-900/20" : "text-[#00D26A] bg-slate-100/60" 
                                : isDark ? "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40" : "text-slate-400 hover:text-slate-900 hover:bg-slate-100/20"
                            )}
                          >
                            <subItem.icon size={12} className="shrink-0" />
                            <span className="flex-1 text-left">{subItem.label}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => setIsAdvancedExpanded(!isAdvancedExpanded)}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-4 py-2 rounded-lg text-xs font-semibold transition-all text-left",
                      activeTab.startsWith('settings-advanced') 
                        ? isDark ? "text-[#00D26A] bg-zinc-900/40" : "text-[#00D26A] bg-slate-100/85" 
                        : isDark ? "text-slate-400 hover:text-white hover:bg-zinc-900/20" : "text-slate-500 hover:text-slate-950 hover:bg-slate-100/40"
                    )}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <Settings size={14} className="shrink-0" />
                      <span className="text-left">Configurações Avançadas</span>
                    </div>
                    <ChevronDown size={12} className={cn("shrink-0 transition-transform", isAdvancedExpanded && "rotate-180")} />
                  </button>

                  <AnimatePresence>
                    {isAdvancedExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden pl-6 space-y-1"
                      >
                        {advancedSettingsItems.map(subItem => (
                          <button
                            key={subItem.id}
                            onClick={() => setActiveTab(subItem.id)}
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-2 rounded-lg text-[11px] font-semibold transition-all text-left",
                              activeTab === subItem.id 
                                ? isDark ? "text-[#00D26A] bg-zinc-900/20" : "text-[#00D26A] bg-slate-100/60" 
                                : isDark ? "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40" : "text-slate-400 hover:text-slate-900 hover:bg-slate-100/20"
                            )}
                          >
                            <subItem.icon size={12} className="shrink-0" />
                            <span className="flex-1 text-left">{subItem.label}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Theme Toggle section inside workspace sidebar */}
      <div className={cn(
        "px-4 py-3 border-t",
        isDark ? "border-zinc-900/40 bg-zinc-950/10" : "border-slate-100 bg-slate-50/50"
      )}>
        <ThemeToggle theme={theme} onChange={setTheme} isCollapsed={isCollapsed} />
      </div>

      {/* Sair Footer */}
      <div className={cn(
        "p-4 border-t",
        isDark ? "border-zinc-900/60 bg-zinc-950/20" : "border-slate-100 bg-slate-50/20"
      )}>
        <button 
          onClick={onLogout}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-semibold text-xs tracking-wider",
            isDark 
              ? "text-slate-400 hover:bg-red-950/25 hover:text-red-400" 
              : "text-slate-500 hover:bg-red-50 hover:text-red-600",
            isCollapsed && "justify-center"
          )}
        >
          <LogOut className="w-4 h-4" />
          {!isCollapsed && <span className="flex-1 text-left uppercase text-[11px]">Sair</span>}
        </button>
        {!isCollapsed && (
          <div className="mt-6 flex justify-center">
            <span className={cn(
              "text-[10px] font-black tracking-widest uppercase",
              isDark ? "text-slate-600" : "text-slate-300"
            )}>techhouse</span>
          </div>
        )}
      </div>
    </aside>
  );
};
