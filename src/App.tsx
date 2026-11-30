import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { WorkspaceLogin } from './components/WorkspaceLogin';
import { LandingPage } from './components/LandingPage';
import { PricingPage } from './components/PricingPage';
import { ContactPage } from './components/ContactPage';
import { AdminApp } from './components/AdminApp';
import { WorkspaceApp } from './components/WorkspaceApp';
import { WorkspaceClient } from './components/WorkspaceClient';
import { PortalApp } from './components/PortalApp';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [workspaceUser, setWorkspaceUser] = useState<any>(null);
  const [view, setView] = useState<'landing' | 'pricing' | 'contact' | 'login' | 'workspace-login' | 'workspace' | 'workspace-client' | 'app' | 'portal'>('landing');
  const [isLoading, setIsLoading] = useState(true);
  const [portalEventSlug, setPortalEventSlug] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('euvou_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('euvou_theme', theme);
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    // Check if we are on a portal URL (supports root /portal/:slug and subpath /:repo/portal/:slug)
    const path = window.location.pathname;
    const portalMatch = path.match(/\/portal\/([^/?#]+)/);
    if (portalMatch && portalMatch[1]) {
      setPortalEventSlug(portalMatch[1]);
      setView('portal');
    }

    // Simulate initial load
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    setView('app');
  };

  const handleWorkspaceLogin = (userData: any) => {
    setWorkspaceUser(userData);
    setView('workspace');
  };

  const handleLogout = () => {
    setUser(null);
    setWorkspaceUser(null);
    setView('landing');
  };

  const handleAccessWorkspace = (client: any) => {
    setWorkspaceUser({ name: `Admin (${client.name})`, avatar: '' });
    setView('workspace');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Carregando Manual do Expositor...</p>
        </div>
      </div>
    );
  }

  if (view === 'portal' && portalEventSlug) {
    return <PortalApp eventSlug={portalEventSlug} onExit={() => { window.location.href = import.meta.env.BASE_URL || '/'; }} />;
  }

  if (view === 'landing') {
    return <LandingPage onNavigateToLogin={() => setView('login')} onNavigateToPricing={() => setView('pricing')} onNavigateToContact={() => setView('contact')} onNavigateToWorkspace={() => setView('workspace-login')} />;
  }

  if (view === 'pricing') {
    return <PricingPage onBack={() => setView('landing')} />;
  }

  if (view === 'contact') {
    return <ContactPage onBack={() => setView('landing')} />;
  }

  if (view === 'login') {
    return <Login onLogin={handleLogin} onBack={() => setView('landing')} />;
  }

  if (view === 'workspace-login') {
    return <WorkspaceLogin onLogin={handleWorkspaceLogin} onBack={() => setView('landing')} />;
  }

  if (view === 'app') {
    return <AdminApp user={user} onLogout={handleLogout} onAccessWorkspace={handleAccessWorkspace} theme={theme} setTheme={setTheme} />;
  }

  if (view === 'workspace') {
    return <WorkspaceApp user={workspaceUser} onBack={() => setView('landing')} onSelectEvent={() => setView('workspace-client')} theme={theme} setTheme={setTheme} />;
  }

  if (view === 'workspace-client') {
    return <WorkspaceClient user={workspaceUser} onBack={() => setView('workspace')} onSelectEvent={() => setView('app')} theme={theme} setTheme={setTheme} />;
  }

  return null;
};

export default App;
