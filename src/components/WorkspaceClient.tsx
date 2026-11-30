import React, { useState, useEffect } from 'react';
import { WorkspaceDashboard } from './WorkspaceDashboard';
import { CreateEventWizard } from './CreateEventWizard';
import { WorkspaceSidebar } from './WorkspaceSidebar';

interface WorkspaceClientProps {
  user: any;
  onBack: () => void;
  onSelectEvent: () => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const WorkspaceClient: React.FC<WorkspaceClientProps> = ({ user, onBack, onSelectEvent, theme, setTheme }) => {
  const [view, setView] = useState<'workspace' | 'create-event'>('workspace');
  const [activeTab, setActiveTab] = useState('workspace');
  const [events, setEvents] = useState(() => {
    const savedEvents = localStorage.getItem('events');
    return savedEvents ? JSON.parse(savedEvents) : [
      { id: 1, title: 'Evento Teste 2026', date: '10 de Outubro, 2026', image: 'https://picsum.photos/seed/event1/400/300' },
      { id: 2, title: 'Tech Conference 2027', date: '15 de Março, 2027', image: 'https://picsum.photos/seed/event2/400/300' },
      { id: 3, title: 'Workshop Design', date: '20 de Maio, 2027', image: 'https://picsum.photos/seed/event3/400/300' },
    ];
  });

  useEffect(() => {
    localStorage.setItem('events', JSON.stringify(events));
  }, [events]);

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

  if (view === 'create-event') {
    return <CreateEventWizard onBack={() => setView('workspace')} onCreate={handleCreateEvent} />;
  }

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-black text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <WorkspaceSidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user}
        onLogout={onBack}
        onGoToWorkspace={() => {}}
        theme={theme}
        setTheme={setTheme}
      />
      <main className="flex-1 overflow-y-auto h-screen">
        {activeTab === 'prestadores' ? (
          <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">Prestadores</h1>
            <p>Em breve...</p>
          </div>
        ) : (
          <WorkspaceDashboard 
            events={events} 
            onCreateEvent={() => setView('create-event')} 
            onSelectEvent={onSelectEvent} 
            onOpenProviders={() => setActiveTab('prestadores')}
            onLogout={onBack}
          />
        )}
      </main>
    </div>
  );
};
