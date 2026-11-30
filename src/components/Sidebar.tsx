import React, { useState } from 'react';
import { LayoutDashboard, Building2, BookOpen, CreditCard, BarChart3, Users, ChevronLeft, LogOut, Briefcase } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: { name: string; avatar?: string } | null;
  onLogout: () => void;
  menuItems?: { id: string; label: string; icon: any }[];
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

const defaultMenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'clients', label: 'Expositores', icon: Building2 },
  { id: 'providers', label: 'Prestadores', icon: Briefcase },
  { id: 'payments', label: 'Meios de Pagamento', icon: CreditCard },
  { id: 'reports', label: 'Relatórios e Estatísticas', icon: BarChart3 },
  { id: 'users', label: 'Usuários', icon: Users },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout, menuItems = defaultMenuItems, theme, setTheme }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isDark = theme === 'dark';

  return (
    <aside className={cn(
      "transition-all duration-300 flex flex-col h-screen sticky top-0 border-r",
      isCollapsed ? "w-20" : "w-64",
      isDark 
        ? "bg-[#0f172a] border-slate-800/80 text-slate-300" 
        : "bg-white border-slate-200 text-slate-500"
    )}>
      <div className={cn(
        "p-6 flex items-center justify-center relative border-b",
        isDark ? "border-slate-800/60" : "border-slate-100"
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
            "absolute -right-3 top-10 border rounded-full p-1 transition-colors shadow-sm",
            isDark 
              ? "bg-[#1e293b] border-slate-800 text-slate-400 hover:text-white" 
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
          )}
        >
          <ChevronLeft className={cn("w-4 h-4 transition-transform", isCollapsed && "rotate-180")} />
        </button>
      </div>

      <div className={cn(
        "px-4 py-6 flex flex-col items-center border-b",
        isDark ? "border-slate-800/60 bg-slate-900/40" : "border-slate-100"
      )}>
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-3 overflow-hidden border-2",
          isDark ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-50"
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
              "font-semibold",
              isDark ? "text-white" : "text-slate-800"
            )}>{user?.name || 'Usuário'}</p>
            <p className="text-xs text-slate-400">Empresa Exemplo</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id || (item.id === 'providers' && activeTab === 'providers-projects');
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group relative text-left",
                isActive 
                  ? isDark 
                    ? "bg-[#1e293b] text-white font-semibold shadow-inner" 
                    : "bg-slate-50 text-slate-900 font-semibold" 
                  : isDark
                    ? "text-slate-400 hover:bg-[#1e293b]/40 hover:text-white font-medium"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 font-medium"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 bg-[#00D26A] rounded-r-full" />
              )}
              <item.icon className={cn(
                "w-4 h-4",
                isActive 
                  ? isDark ? "text-white" : "text-slate-900" 
                  : isDark ? "text-slate-400 group-hover:text-slate-200" : "text-slate-400 group-hover:text-slate-500"
              )} />
              {!isCollapsed && <span className="flex-1 text-left leading-tight text-[13px] tracking-wide">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Theme Toggle section inside sidebar */}
      <div className={cn(
        "px-4 py-3 border-t",
        isDark ? "border-slate-800/40 bg-slate-900/10" : "border-slate-100 bg-slate-50/50"
      )}>
        <ThemeToggle theme={theme} onChange={setTheme} isCollapsed={isCollapsed} />
      </div>

      <div className={cn(
        "p-4 border-t",
        isDark ? "border-slate-800/60 bg-slate-900/20" : "border-slate-100"
      )}>
        <button 
          onClick={onLogout}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium",
            isDark 
              ? "text-slate-400 hover:bg-red-950/25 hover:text-red-400" 
              : "text-slate-500 hover:bg-red-50 hover:text-red-600",
            isCollapsed && "justify-center"
          )}
        >
          <LogOut className="w-4 h-4" />
          {!isCollapsed && <span className="flex-1 text-left text-[13px] tracking-wide">Sair</span>}
        </button>
        {!isCollapsed && (
          <div className="mt-6 flex justify-center">
            <span className={cn(
              "text-xs font-bold tracking-widest uppercase",
              isDark ? "text-slate-600" : "text-slate-300"
            )}>techhouse</span>
          </div>
        )}
      </div>
    </aside>
  );
};
