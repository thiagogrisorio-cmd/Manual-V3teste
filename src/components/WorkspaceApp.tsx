import React, { useState, useEffect } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { WorkspaceDashboard } from './WorkspaceDashboard';
import { CreateEventWizard } from './CreateEventWizard';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { EventDashboard } from './EventDashboard';
import { EventSettings } from './EventSettings';
import { ExhibitorManager } from './ExhibitorManager';
import { FinancialManager } from './FinancialManager';
import { AuthorizationsManager } from './AuthorizationsManager';
import { Providers } from './Providers';

interface WorkspaceAppProps {
  user: any;
  onBack: () => void;
  onSelectEvent: () => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const WorkspaceApp: React.FC<WorkspaceAppProps> = ({ user, onBack, onSelectEvent, theme, setTheme }) => {
  const [view, setView] = useState<'workspace' | 'create-event' | 'providers'>('workspace');
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [providers, setProviders] = useState<any[]>(() => {
    const saved = localStorage.getItem('workspaceProviders');
    return saved ? JSON.parse(saved) : [];
  });
  const [events, setEvents] = useState(() => {
    const savedEvents = localStorage.getItem('events');
    return savedEvents ? JSON.parse(savedEvents) : [
      { id: 1, title: 'Evento Teste 2026', date: '2026-10-10', image: 'https://picsum.photos/seed/event1/400/300' },
      { id: 2, title: 'Tech Conference 2027', date: '2027-03-15', image: 'https://picsum.photos/seed/event2/400/300' },
      { id: 3, title: 'Workshop Design', date: '2027-05-20', image: 'https://picsum.photos/seed/event3/400/300' },
    ];
  });

  useEffect(() => {
    localStorage.setItem('events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('workspaceProviders', JSON.stringify(providers));
  }, [providers]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, selectedEvent]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day} de ${month}, ${year}`;
  };

  const handleCreateEvent = (data: any) => {
    const newEvent = {
      id: events.length + 1,
      title: data.name,
      date: formatDate(data.startDate),
      image: `https://picsum.photos/seed/${data.name}/400/300`
    };
    setEvents([...events, newEvent]);
    setView('workspace');
  };

  const handleUpdateEvent = (updatedEvent: any) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
    setSelectedEvent(updatedEvent);
  };

  const renderEventContent = () => {
    if (activeTab === 'dashboard') {
      return (
        <EventDashboard 
          event={selectedEvent} 
          user={user} 
          onStartConfig={() => setActiveTab('settings-basic-iniciais')} 
        />
      );
    }
    
    if (activeTab === 'clients') {
      return <ExhibitorManager event={selectedEvent} onUpdateEvent={handleUpdateEvent} />;
    }

    if (activeTab === 'providers' || activeTab === 'providers-projects') {
      return (
        <Providers 
          initialView={activeTab === 'providers-projects' ? 'projects' : 'list'}
          providers={providers} 
          setProviders={setProviders} 
          events={events} 
        />
      );
    }

    if (activeTab === 'notifications') {
      return (
        <div className="p-8 h-full">
          <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm flex flex-col h-full text-center">
            <h1 className="text-3xl font-bold text-slate-800 mb-8">Notificações</h1>
            <div className="m-auto text-slate-500">
              <h3 className="font-bold text-slate-800 text-xl mb-2">Em Desenvolvimento</h3>
              <p>Funcionalidade de agendamento e envio de notificações.</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'financial') {
      return <FinancialManager />;
    }
    
    if (activeTab.startsWith('settings')) {
      return <EventSettings event={selectedEvent} activeTab={activeTab} setActiveTab={setActiveTab} onUpdateEvent={handleUpdateEvent} user={user} />;
    }

    if (activeTab.startsWith('authorizations')) {
      return <AuthorizationsManager event={selectedEvent} activeTab={activeTab} />;
    }

    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-900/40 rounded-full flex items-center justify-center mx-auto border border-transparent dark:border-zinc-800/40">
            <LayoutDashboard className="text-slate-300 dark:text-zinc-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Em desenvolvimento</h2>
          <p className="text-slate-500 dark:text-zinc-400">A aba {activeTab} estará disponível em breve.</p>
        </div>
      </div>
    );
  };

  if (view === 'create-event') {
    return <CreateEventWizard onBack={() => setView('workspace')} onCreate={handleCreateEvent} />;
  }

  if (view === 'providers') {
    return (
      <div className="flex flex-col h-screen bg-slate-50 dark:bg-black transition-colors">
        <div className="p-4 bg-white dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 transition-colors">
          <button onClick={() => setView('workspace')} className="text-emerald-600 font-semibold hover:underline">
            ← Voltar para Workspace
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <Providers 
            providers={providers} 
            setProviders={setProviders} 
            events={events} 
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-black text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {selectedEvent && (
        <WorkspaceSidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          user={user}
          onLogout={onBack}
          onGoToWorkspace={() => setSelectedEvent(null)}
          theme={theme}
          setTheme={setTheme}
        />
      )}
      <main className="flex-1 overflow-y-auto h-screen">
        {selectedEvent ? (
            renderEventContent()
        ) : (
            <WorkspaceDashboard 
              events={events} 
              onCreateEvent={() => setView('create-event')} 
              onSelectEvent={(event: any) => {
                setSelectedEvent(event);
                setActiveTab('dashboard');
              }} 
              onOpenProviders={() => setView('providers')}
              onLogout={onBack}
            />
        )}
      </main>
    </div>
  );
};
