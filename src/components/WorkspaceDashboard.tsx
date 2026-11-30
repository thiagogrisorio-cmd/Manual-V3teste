import React from 'react';
import { PlusCircle, CreditCard, Settings, LogOut, Briefcase, Calendar } from 'lucide-react';

export const WorkspaceDashboard: React.FC<{events: any[], onCreateEvent: () => void, onSelectEvent: (event: any) => void, onOpenProviders: () => void, onLogout: () => void}> = ({ events = [], onCreateEvent, onSelectEvent, onOpenProviders, onLogout }) => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Meu Workspace</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gerencie seus eventos e acompanhe o desempenho.</p>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={onLogout} className="text-slate-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2 font-semibold transition-colors">
            <LogOut size={20} /> Sair
          </button>
          <button onClick={onOpenProviders} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md border border-slate-200 dark:border-zinc-800/60 text-slate-700 dark:text-slate-300 px-6 py-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-zinc-800/40 flex items-center gap-2 font-semibold shadow-sm transition-all">
            <Briefcase size={20} /> Prestadores
          </button>
          <button onClick={onCreateEvent} className="bg-emerald-600 text-white px-6 py-3 rounded-2xl hover:bg-emerald-700 flex items-center gap-2 font-semibold shadow-lg shadow-emerald-500/20">
            <PlusCircle size={20} /> Criar Novo Evento
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-3xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
          <h2 className="text-sm font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Eventos Criados</h2>
          <p className="text-5xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">{events.length}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-3xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
          <h2 className="text-sm font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Eventos Disponíveis</h2>
          <p className="text-5xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">{events.length}</p>
        </div>
        <div className="flex flex-col gap-3">
          <button className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md border border-slate-200 dark:border-zinc-800/60 px-6 py-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-zinc-800/40 flex items-center gap-3 font-semibold text-slate-700 dark:text-slate-300 w-full transition-all">
            <CreditCard size={20} /> Comprar mais eventos
          </button>
          <button className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md border border-slate-200 dark:border-zinc-800/60 px-6 py-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-zinc-800/40 flex items-center gap-3 font-semibold text-slate-700 dark:text-slate-300 w-full transition-all">
            <Settings size={20} /> Alterar plano
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Meus Eventos</h3>
        <div className="grid md:grid-cols-3 gap-8">
          {events && events.map(event => (
            <button 
              key={event.id} 
              onClick={() => onSelectEvent(event)} 
              className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md rounded-[32px] border border-slate-100 dark:border-zinc-800/60 shadow-sm overflow-hidden hover:shadow-xl dark:hover:shadow-zinc-900/20 transition-all duration-300 text-left group flex flex-col h-full"
            >
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={event.image || `https://picsum.photos/seed/${event.id}/400/300`} 
                  alt={event.title || 'Evento'} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  referrerPolicy="no-referrer" 
                />
                <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors" />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h4 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                  {event.title || 'Sem título'}
                </h4>
                <div className="mt-auto pt-4 flex items-center gap-2 text-slate-400 dark:text-slate-500">
                  <Calendar size={14} className="text-emerald-500" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">{event.date || 'Data a definir'}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
