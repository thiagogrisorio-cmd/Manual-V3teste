import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ExhibitorPortal from './ExhibitorPortal';
import { Check, Sun, Moon } from 'lucide-react';

interface PortalAppProps {
  eventSlug: string;
  onExit: () => void;
}

export const PortalApp: React.FC<PortalAppProps> = ({ eventSlug, onExit }) => {
  const [step, setStep] = useState<'login' | 'terms' | 'password' | 'portal' | 'success'>(() => {
    return new URLSearchParams(window.location.search).get('skipLogin') === 'true' ? 'portal' : 'login';
  });
  
  // Theme state synchronized with localStorage
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('euvou_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [emailInput, setEmailInput] = useState('contato@teste.com.br');
  const [currentExhibitor, setCurrentExhibitor] = useState<any>(null);
  const [isExhibitorAdmin, setIsExhibitorAdmin] = useState(true);

  // We'll mock the event data retrieving for the portal
  const [eventData, setEventData] = useState<any>(null);

  useEffect(() => {
    // Apply theme classes to document root and body
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    localStorage.setItem('euvou_theme', theme);
  }, [theme]);

  useEffect(() => {
    const loadEvent = () => {
      // Attempt to parse events from localStorage
      const savedEvents = localStorage.getItem('events');
      let events = [];
      if (savedEvents) {
        try {
          events = JSON.parse(savedEvents);
        } catch (e) {}
      }
      
      // Find the event that matches the slug
      const ev = events.find((e: any) => {
        const eventNameStr = e.name?.pt || e.title || e.name || '';
        const slug = eventNameStr.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        return slug === eventSlug;
      });
      if (ev) {
        setEventData(ev);
      } else {
        // Mock event if not found
        setEventData({
          id: 'mock',
          name: eventSlug.replace(/-/g, ' ').toUpperCase(),
          title: eventSlug.replace(/-/g, ' ').toUpperCase(),
          themes: {
            colors: { background: '#0984e3', font: '#ffffff' },
            bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
            logoUrl: ''
          },
          texts: {
            acceptance: { pt: '<p>Estimado expositor,</p><p>Seja bem vindo ao portal.</p>' }
          },
          forms: [],
          agenda: [],
          downloads: []
        });
      }
    };

    loadEvent();
    
    // Listen for changes in other tabs
    window.addEventListener('storage', loadEvent);
    return () => window.removeEventListener('storage', loadEvent);
  }, [eventSlug]);

  useEffect(() => {
    if (!eventData) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('set_password') === 'true') {
      const email = params.get('email');
      if (email) {
        setEmailInput(email);
        handleLoginSubmit(email);
        setStep('password');
      }
    }
  }, [eventData]);

  const handleLoginSubmit = (email: string) => {
    const savedExhibitors = localStorage.getItem(`event-exhibitors-${eventData?.id}`);
    let exhibitorsList = [];
    if (savedExhibitors) {
      try {
        exhibitorsList = JSON.parse(savedExhibitors);
      } catch (e) {}
    }
    
    const emailLower = email.toLowerCase().trim();
    
    // Find matching exhibitor
    let foundExhibitor = exhibitorsList.find((ex: any) => {
      return (
        ex.email?.toLowerCase().trim() === emailLower ||
        ex.contact?.email?.toLowerCase().trim() === emailLower ||
        ex.accessUsers?.some((u: any) => u.username?.toLowerCase().trim() === emailLower) ||
        ex.portalUsers?.some((u: any) => u.email?.toLowerCase().trim() === emailLower)
      );
    });
    
    // If we didn't find one, fallback to first, or create a virtual one
    if (!foundExhibitor && exhibitorsList.length > 0) {
      foundExhibitor = exhibitorsList[0];
    }
    
    if (foundExhibitor) {
      setCurrentExhibitor(foundExhibitor);
      // Determine if they are the admin
      const isAdmin = 
        foundExhibitor.email?.toLowerCase().trim() === emailLower ||
        foundExhibitor.contact?.email?.toLowerCase().trim() === emailLower ||
        foundExhibitor.accessUsers?.some((u: any) => u.username?.toLowerCase().trim() === emailLower);
        
      setIsExhibitorAdmin(isAdmin);
    } else {
      const fallbackEx = {
        id: 'virtual-exhibitor',
        name: 'Expositor Teste Ltda',
        email: 'contato@teste.com.br',
        contact: {
          name: 'Carlos Oliveira',
          role: 'Gerente Comercial',
          mobile: '(11) 98888-8888',
          email: 'carlos@teste.com.br'
        },
        accessUsers: [{ id: 'u1', username: 'carlos@teste.com.br' }],
        portalUsers: []
      };
      setCurrentExhibitor(fallbackEx);
      setIsExhibitorAdmin(true);
    }
  };

  const bannerImageUrl = eventData?.themes?.desktop?.pt || eventData?.themes?.bannerUrl;
  const bannerStyle = bannerImageUrl
    ? { 
        backgroundImage: `url("${bannerImageUrl}")`, 
        backgroundColor: eventData?.themes?.colors?.background || '#0984e3',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }
    : { backgroundColor: eventData?.themes?.colors?.background || '#0984e3' };
    
  if (!eventData) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    );
  }

  const now = new Date();
  const hasAccessDates = eventData?.manualAccessDates?.start || eventData?.manualAccessDates?.end;
  let isAccessBlocked = false;
  if (hasAccessDates) {
    if (eventData.manualAccessDates.start) {
      const startDate = new Date(eventData.manualAccessDates.start);
      if (now < startDate) {
        isAccessBlocked = true;
      }
    }
    if (eventData.manualAccessDates.end) {
      const endDate = new Date(eventData.manualAccessDates.end);
      if (now > endDate) {
        isAccessBlocked = true;
      }
    }
  }

  if (isAccessBlocked) {
    return (
      <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${theme === 'dark' ? 'bg-black text-white' : 'bg-slate-50 text-slate-900'}`}>
        <div className="h-48 w-full bg-cover bg-center" style={bannerStyle} />
        <div className="flex-1 flex items-start justify-center p-6 -mt-24">
          <div className={`rounded-3xl shadow-2xl w-full max-w-lg p-10 text-center space-y-6 relative z-10 border animate-in fade-in zoom-in-95 duration-500 ${theme === 'dark' ? 'bg-zinc-950/80 border-zinc-850' : 'bg-white border-slate-100'}`}>
            <div className="w-20 h-20 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <div className="space-y-3">
              <h1 className="text-2xl font-extrabold tracking-tight">Manual Encerrado ou Indisponível</h1>
              <p className={`font-medium leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>
                {eventData.deactivationMessage || 'O acesso (login) ao Manual do Expositor foi encerrado. Caso precise de ajuda ou informações adicionais, entre em contato com a organização do evento.'}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-zinc-850">
              <button onClick={onExit} className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold py-3.5 px-8 rounded-2xl transition-all">
                Sair do Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'portal') {
      return (
        <ExhibitorPortal 
          exhibitor={currentExhibitor} 
          isExhibitorAdmin={isExhibitorAdmin}
          loggedInEmail={emailInput}
          event={eventData} 
          onBack={onExit} 
          theme={theme}
          setTheme={setTheme}
        />
      );
  }

  // Fallback images if not set
  const desktopImg = eventData?.themes?.desktop?.pt || eventData?.themes?.bannerUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80";
  const mobileImg = eventData?.themes?.mobile?.pt || eventData?.themes?.logoUrl || "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&q=80";

  return (
    <div className={`min-h-screen flex flex-col md:flex-row font-sans transition-colors duration-300 ${theme === 'dark' ? 'bg-black text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Theme toggle button - Highly Visible */}
      <button 
        type="button"
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        className="fixed top-6 right-6 z-50 p-3 rounded-full shadow-lg border hover:scale-105 transition-transform flex items-center gap-2 text-xs font-black select-none"
        style={{
          backgroundColor: theme === 'dark' ? '#111' : '#fff',
          borderColor: theme === 'dark' ? '#333' : '#e2e8f0',
          color: theme === 'dark' ? '#fff' : '#1e293b'
        }}
      >
        {theme === 'light' ? (
          <>
            <Moon size={16} className="text-indigo-500" />
            <span>Modo Escuro</span>
          </>
        ) : (
          <>
            <Sun size={16} className="text-amber-500" />
            <span>Modo Claro</span>
          </>
        )}
      </button>

      {/* Left Column: Temas e Imagens Showcase (Desktop & Mobile Preview) */}
      <div className="hidden md:flex md:w-1/2 bg-slate-950 relative overflow-hidden flex-col justify-between p-12">
        {/* Background Desktop Image with overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 transition-all duration-700 hover:scale-105"
          style={{ backgroundImage: `url("${desktopImg}")` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30" />
        
        {/* Event logo / name */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-emerald-500/25">
            {eventData?.name?.charAt(0) || 'E'}
          </div>
          <div>
            <h2 className="text-white font-black text-xl leading-none">{eventData?.name?.pt || 'Portal do Expositor'}</h2>
            <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest mt-1 block">Painel Oficial</span>
          </div>
        </div>

        {/* Dynamic Display of Mobile Image in a Smartphone mockup frame */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto">
          <div className="relative w-64 aspect-[9/18.5] bg-slate-900 rounded-[44px] p-3 shadow-[0_25px_60px_rgba(0,0,0,0.8)] border-4 border-slate-800 ring-1 ring-white/10 scale-90 xl:scale-100 transform hover:scale-105 transition-transform duration-500">
            
            {/* Phone Ear Speaker & Notch Mock */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-900 rounded-b-xl z-20 flex items-center justify-center">
              <div className="w-10 h-1 bg-slate-800 rounded-full" />
              <div className="w-2 h-2 bg-slate-800 rounded-full ml-2" />
            </div>
            
            {/* Mobile Image Screen */}
            <div className="w-full h-full rounded-[34px] overflow-hidden bg-slate-950 relative border border-white/5">
              <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url("${mobileImg}")` }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/60 to-transparent p-5 pt-12 text-white">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block mb-1">Visualização Mobile</span>
                <h4 className="text-sm font-black tracking-tight leading-tight">Configurações e manuais do evento na palma da sua mão</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center justify-between">
          <span>{eventData?.name?.pt || 'Feira 2025'}</span>
          <span>© EUVOU CO-ORGANIZAÇÃO</span>
        </div>
      </div>

      {/* Right Column: Portal Login/Terms/Password Flow */}
      <div className={`flex-1 flex items-center justify-center p-6 ${theme === 'dark' ? 'bg-black' : 'bg-slate-50'}`}>
        
        <AnimatePresence mode="wait">
        
          {step === 'login' && (
            <motion.div 
              key="login"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className={`rounded-3xl p-8 sm:p-10 shadow-2xl w-full max-w-md border transition-all duration-300 ${theme === 'dark' ? 'bg-[#111111]/70 backdrop-blur-md border-neutral-800/80 text-white' : 'bg-white border-slate-100 text-slate-900'}`}
            >
              <div className="space-y-6">
                <div className="text-center">
                  <h1 className="text-3xl font-black tracking-tight">Entrar</h1>
                  <p className={`text-sm mt-2 font-medium ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-500'}`}>
                    Informe seus dados de login para este evento
                  </p>
                </div>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const emailVal = (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value;
                    setEmailInput(emailVal);
                    handleLoginSubmit(emailVal);
                    setStep('terms');
                  }} 
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <label className={`text-xs font-extrabold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>E-mail</label>
                    <input 
                      type="email" 
                      name="email"
                      required
                      defaultValue="contato@teste.com.br"
                      className={`w-full p-3.5 border rounded-2xl outline-none text-sm font-bold transition-all ${theme === 'dark' ? 'bg-[#1a1a1a] border-neutral-800 text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10' : 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'}`}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className={`text-xs font-extrabold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>Senha</label>
                    <input 
                      type="password" 
                      name="password"
                      required
                      defaultValue="123456"
                      className={`w-full p-3.5 border rounded-2xl outline-none text-sm font-bold transition-all ${theme === 'dark' ? 'bg-[#1a1a1a] border-neutral-800 text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10' : 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'}`}
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98] cursor-pointer"
                  >
                    Entrar no Portal
                  </button>
                  
                  <div className="text-center pt-2">
                    <button type="button" className={`text-xs font-extrabold uppercase tracking-widest transition-colors ${theme === 'dark' ? 'text-zinc-500 hover:text-zinc-300' : 'text-slate-400 hover:text-slate-700'}`}>
                      Esqueci minha senha
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'terms' && (
            <motion.div 
              key="terms"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className={`rounded-3xl p-8 sm:p-10 shadow-2xl w-full max-w-2xl border transition-all duration-300 space-y-8 ${theme === 'dark' ? 'bg-[#111111]/70 backdrop-blur-md border-neutral-800/80 text-white' : 'bg-white border-slate-100 text-slate-900'}`}
            >
                <div className="space-y-2 border-b border-slate-100 dark:border-zinc-850 pb-4">
                  <h2 className="text-2xl font-black tracking-tight">Termos de Responsabilidade</h2>
                  <p className={`text-xs font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-500'}`}>Por favor, leia e declare-se de acordo</p>
                </div>
                
                <div 
                  className={`text-sm leading-relaxed whitespace-pre-line max-h-96 overflow-y-auto pr-2 custom-scrollbar ${theme === 'dark' ? 'text-zinc-300' : 'text-slate-600'}`} 
                  dangerouslySetInnerHTML={{ __html: eventData?.texts?.acceptance?.pt || '<p>A partir de agora, você é o responsável pelo gerenciamento das informações, preenchimento e envio dos formulários necessários referentes ao seu estande, nas datas limites.</p><p>Para acessar o conteúdo do Manual e declarar-se responsável por ele é só clicar no de acordo.</p>' }} 
                />

                <div className="flex items-center gap-4 pt-6 border-t border-slate-100 dark:border-zinc-850">
                    <button 
                        onClick={() => setStep('login')}
                        className={`flex-1 py-4 px-8 rounded-2xl border font-extrabold text-sm transition-all active:scale-[0.98] ${theme === 'dark' ? 'border-neutral-800 text-zinc-400 hover:bg-neutral-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                        Sair
                    </button>
                    <button 
                        onClick={() => setStep('password')}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
                    >
                        De acordo
                    </button>
                </div>
            </motion.div>
          )}

          {step === 'password' && (
            <motion.div 
              key="password"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-md flex flex-col items-center space-y-6"
            >
              <div className={`rounded-3xl p-8 sm:p-10 shadow-2xl w-full border transition-all duration-300 space-y-6 ${theme === 'dark' ? 'bg-[#111111]/70 backdrop-blur-md border-neutral-800/80 text-white' : 'bg-white border-slate-100 text-slate-900'}`}>
                <div className="text-center">
                  <h1 className="text-2xl font-black tracking-tight">Crie sua Senha</h1>
                  <p className={`text-xs mt-2 font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-500'}`}>
                    Defina sua chave de acesso pessoal
                  </p>
                </div>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStep('success');
                  }} 
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className={`text-xs font-extrabold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>Senha atual (enviada provisoriamente)</label>
                    <input 
                      type="password" 
                      required
                      className={`w-full p-3.5 border rounded-2xl outline-none text-sm font-bold transition-all ${theme === 'dark' ? 'bg-[#1a1a1a] border-neutral-800 text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10' : 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'}`}
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className={`text-xs font-extrabold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>Nova senha</label>
                    <input 
                      type="password" 
                      required
                      className={`w-full p-3.5 border rounded-2xl outline-none text-sm font-bold transition-all ${theme === 'dark' ? 'bg-[#1a1a1a] border-neutral-800 text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10' : 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={`text-xs font-extrabold uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-slate-600'}`}>Confirme a nova senha</label>
                    <input 
                      type="password" 
                      required
                      className={`w-full p-3.5 border rounded-2xl outline-none text-sm font-bold transition-all ${theme === 'dark' ? 'bg-[#1a1a1a] border-neutral-800 text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10' : 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10'}`}
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98] cursor-pointer"
                  >
                    Gravar Senha e Acessar
                  </button>
                </form>
              </div>

              <button 
                onClick={() => setStep('portal')}
                className={`py-3 px-8 rounded-2xl font-extrabold text-xs uppercase tracking-widest transition-colors ${theme === 'dark' ? 'text-zinc-400 hover:text-zinc-200' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Definir mais tarde
              </button>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-emerald-500 rounded-[32px] shadow-2xl w-full max-w-md p-10 flex flex-col items-center justify-center text-center text-white space-y-6"
            >
                <div className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center">
                    <Check size={32} className="text-white animate-bounce" strokeWidth={3} />
                </div>
                <div className="space-y-2">
                  <h1 className="text-3xl font-black tracking-tight">Senha Gravada!</h1>
                  <p className="text-emerald-100 font-medium text-sm leading-relaxed">Sua senha foi cadastrada com sucesso. Agora você já pode acessar o Portal do Expositor.</p>
                </div>
                <button 
                    onClick={() => setStep('portal')}
                    className="w-full bg-white text-emerald-600 font-extrabold py-3.5 px-8 rounded-2xl hover:bg-slate-50 transition-colors shadow-md text-sm uppercase tracking-wider"
                >
                    Acessar Painel ➔
                </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

