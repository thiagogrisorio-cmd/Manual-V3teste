import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Dashboard } from './Dashboard';
import { Clients } from './Clients';
import { Providers } from './Providers';
import { Payments } from './Payments';
import { Reports } from './Reports';
import { Users } from './Users';
import { motion, AnimatePresence } from 'motion/react';
import { Client, initialClients } from '../types/client';

interface AdminAppProps {
  user: any;
  onLogout: () => void;
  onAccessWorkspace: (client: any) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ user, onLogout, onAccessWorkspace, theme, setTheme }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clientsInitialView, setClientsInitialView] = useState<'list' | 'create'>('list');
  const [providersInitialView, setProvidersInitialView] = useState<'list' | 'create'>('list');
  const [clients, setClients] = useState<Client[]>(initialClients.filter(c => !c.isPrestador));
  const [providers, setProviders] = useState<Client[]>(initialClients.filter(c => c.isPrestador));

  const handleCreateClient = () => {
    setClientsInitialView('create');
    setActiveTab('clients');
  };

  const handleCreateProvider = () => {
    setProvidersInitialView('create');
    setActiveTab('providers');
  };

  const renderContent = () => {
    const eventCount = JSON.parse(localStorage.getItem('events') || '[]').length || 3;
    
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onCreateClient={handleCreateClient} clientCount={clients.length} eventCount={eventCount} />;
      case 'clients':
        return (
          <Clients 
            key={`${activeTab}-${clientsInitialView}`} 
            initialView={clientsInitialView} 
            clients={clients}
            setClients={setClients}
            onAccessWorkspace={onAccessWorkspace}
          />
        );
      case 'providers':
      case 'providers-projects':
        return (
          <Providers 
            key={`${activeTab}-${providersInitialView}`} 
            initialView={activeTab === 'providers-projects' ? 'projects' : providersInitialView} 
            providers={providers}
            setProviders={setProviders}
          />
        );
      case 'payments':
        return <Payments />;
      case 'reports':
        return <Reports />;
      case 'users':
        return <Users />;
      default:
        return <Dashboard onCreateClient={handleCreateClient} clientCount={clients.length} eventCount={eventCount} />;
    }
  };

  return (
    <div className={`flex min-h-screen transition-colors duration-300 ${theme === 'dark' ? "bg-black text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'clients') {
            setClientsInitialView('list');
          }
          if (tab !== 'providers') {
            setProvidersInitialView('list');
          }
        }} 
        user={user}
        onLogout={onLogout}
        theme={theme}
        setTheme={setTheme}
      />
      <main className="flex-1 overflow-y-auto h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};
