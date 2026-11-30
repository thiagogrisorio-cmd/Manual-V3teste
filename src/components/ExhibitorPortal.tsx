import React, { useState, useEffect } from 'react';
import { 
  LayoutGrid, List, Search, Bell, ChevronDown, ChevronLeft, Check, X, Building2, User, 
  Download, Calendar, Mail, FileText, ChevronRight, AlertCircle, CreditCard, 
  Menu, ArrowLeft, Home, Rocket, ShoppingCart, CheckSquare, Wrench, Layers, 
  Ticket, Smartphone, Headphones, ExternalLink, Users, Info, ArrowRight, ArrowRight as ArrowRightIcon,
  Clipboard, PanelLeft, Layout
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

// Map of modern Lucide icons for easy dynamic rendering
const iconMap: Record<string, React.ComponentType<any>> = {
  Home,
  Rocket,
  ShoppingCart,
  CheckSquare,
  Wrench,
  Layers,
  Download,
  Ticket,
  Smartphone,
  Headphones,
  Bell,
  LayoutGrid,
  FileText,
  CreditCard,
  Building2,
  Users
};

const CredentialFormView = ({ form, exhibitor, onFinish }: { form: any, exhibitor?: any, onFinish: () => void }) => {
    // Determine the available credentials configured for this form
    const availableCredentials = form.credentials || [];
    
    const [selectedCredTypeId, setSelectedCredTypeId] = useState<string>(availableCredentials.length > 0 ? availableCredentials[0].id : '');
    const [addedCreds, setAddedCreds] = useState<any[]>([]);
    const [agreed, setAgreed] = useState(false);

    // Form states for new credential
    const [newCred, setNewCred] = useState<any>({
        country: 'Brasil',
        document: '', // CPF or Passport
        fullName: '',
        badgeName: '',
        state: '',
        city: '',
        position: '', // Cargo
        email: ''
    });

    const activeCredConfig = availableCredentials.find((c: any) => c.id === selectedCredTypeId) || availableCredentials[0];

    // Calculando a área total dos contratos para regras de 'per_m2'
    const totalM2 = (exhibitor?.contracts || []).reduce((acc: number, curr: any) => {
        const size = parseFloat(curr.size);
        return acc + (isNaN(size) ? 0 : size);
    }, 0);

    let limitAmount = 0;
    if (activeCredConfig) {
        if (activeCredConfig.format === 'per_m2') {
            const credsPerM2 = parseFloat(activeCredConfig.perM2 || '0');
            limitAmount = Math.floor(totalM2 * credsPerM2);
        } else if (activeCredConfig.format === 'fixed_stand') {
            const perStand = parseInt(activeCredConfig.perStand || '0', 10);
            limitAmount = perStand * (exhibitor?.contracts?.length || 1);
        } else if (activeCredConfig.format === 'paid' || activeCredConfig.format === 'free') {
            limitAmount = activeCredConfig.maxLimit ? parseInt(activeCredConfig.maxLimit, 10) : 999;
        }
    }
    
    // Auto populate badge name based on fullName
    const handleFullNameChange = (val: string) => {
        const parts = val.trim().split(' ');
        const badgeName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]}` : parts[0];
        setNewCred((prev: any) => ({ ...prev, fullName: val, badgeName }));
    };

    const handleAdd = () => {
        if (!newCred.fullName) return;
        if (activeCredConfig?.emailRequired === 'required' && !newCred.email) {
            alert('O email é obrigatório para esse tipo de credencial.');
            return;
        }
        if (newCred.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newCred.email)) {
             alert('O e-mail digitado não é válido.');
             return;
        }

        setAddedCreds(prev => [...prev, { ...newCred, id: Math.random().toString(), credTypeId: selectedCredTypeId }]);
        setNewCred({ country: 'Brasil', document: '', fullName: '', badgeName: '', state: '', city: '', position: '', email: '' });
    };

    const filteredCreds = addedCreds.filter(c => c.credTypeId === selectedCredTypeId);

    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-[#444444] text-white p-5 flex justify-between items-center">
                <h2 className="text-xl font-bold">Solicitação de Credenciais</h2>
            </div>
            <div className="p-8 space-y-8">
                
                {/* Limits summary block matching the mockup style */}
                {activeCredConfig && (
                    <div className="border border-slate-200 p-4 flex flex-wrap gap-x-12 gap-y-4 text-sm font-bold text-slate-500 rounded-md">
                        <div className="space-y-2">
                            <p>TOTAL DE CREDENCIAIS DE DIREITO: (+) <span className="text-red-600 font-bold">{limitAmount > 900 ? '∞' : String(limitAmount).padStart(3, '0')}</span></p>
                            <p>CREDENCIAIS ADICIONAIS GRATUITAS: (+) <span className="text-red-600 font-bold">000</span></p>
                            <p>CREDENCIAIS ADICIONAIS C/CUSTO: (+) <span className="text-red-600 font-bold">000</span></p>
                            <p>CREDENCIAIS CADASTRADAS: (-) <span className="text-red-600 font-bold">{String(filteredCreds.length).padStart(3, '0')}</span></p>
                            <p>CREDENCIAIS DISPONÍVEIS: (=) <span className="text-red-600 font-bold">{limitAmount > 900 ? '∞' : String(Math.max(0, limitAmount - filteredCreds.length)).padStart(3, '0')}</span></p>
                        </div>
                        <div className="space-y-2">
                            <p>CREDENCIAIS ADICIONAIS SOLICITADAS: <span className="text-red-600 font-bold">000</span></p>
                            <p>CREDENCIAIS NÃO AUTORIZADAS: <span className="text-red-600 font-bold">000</span></p>
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-8">
                    {/* The form to add credential */}
                    <div className="w-full space-y-4">
                        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">Adicionar {activeCredConfig?.name?.pt || 'Credencial'}</h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">País</label>
                                <select 
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium"
                                    value={newCred.country}
                                    onChange={e => setNewCred({...newCred, country: e.target.value})}
                                >
                                    <option value="Brasil">Brasil</option>
                                    <option value="Estados Unidos">Estados Unidos</option>
                                    <option value="Outro">Outros</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">{newCred.country === 'Brasil' ? 'CPF' : 'Passaporte'}</label>
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium" 
                                    value={newCred.document}
                                    onChange={e => setNewCred({...newCred, document: e.target.value})}
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Nome Completo</label>
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium" 
                                    value={newCred.fullName}
                                    onChange={e => handleFullNameChange(e.target.value)}
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Nome para credencial</label>
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium" 
                                    value={newCred.badgeName}
                                    onChange={e => setNewCred({...newCred, badgeName: e.target.value})}
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Cargo</label>
                                <select 
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium"
                                    value={newCred.position}
                                    onChange={e => setNewCred({...newCred, position: e.target.value})}
                                >
                                    <option value="">Selecione um cargo...</option>
                                    {(activeCredConfig?.positions || []).map((pos: any, index: number) => (
                                        <option key={pos.id || `pos-${index}`} value={pos.name.pt}>{pos.name.pt}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Estado</label>
                                <input 
                                    type="text" 
                                    disabled={newCred.country !== 'Brasil'}
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium disabled:bg-slate-100" 
                                    value={newCred.state}
                                    onChange={e => setNewCred({...newCred, state: e.target.value})}
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Cidade</label>
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium" 
                                    value={newCred.city}
                                    onChange={e => setNewCred({...newCred, city: e.target.value})}
                                />
                            </div>

                            {activeCredConfig?.emailRequired && activeCredConfig?.emailRequired !== 'none' && (
                                <div className="space-y-1 col-span-2">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase">
                                        E-mail {activeCredConfig.emailRequired === 'required' ? '(Obrigatório)' : '(Opcional)'}
                                    </label>
                                    <input 
                                        type="email" 
                                        className="w-full p-2 border border-slate-200 rounded outline-none text-sm font-medium" 
                                        value={newCred.email}
                                        onChange={e => setNewCred({...newCred, email: e.target.value})}
                                    />
                                </div>
                            )}

                        </div>
                        <button 
                            onClick={handleAdd}
                            className="bg-slate-800 text-white px-4 py-2 font-bold text-sm rounded hover:bg-slate-700 transition"
                        >
                            Acrescentar Credencial
                        </button>
                    </div>
                </div>

                {filteredCreds.length > 0 && (
                    <div className="space-y-4 pt-4 border-t border-slate-200">
                        <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">Credenciais Cadastradas ({filteredCreds.length})</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                                        <th className="font-bold py-2 px-3 border border-slate-200">{newCred.country === 'Brasil' ? 'CPF' : 'Documento'}</th>
                                        <th className="font-bold py-2 px-3 border border-slate-200">Nome Completo</th>
                                        <th className="font-bold py-2 px-3 border border-slate-200">Nome Crachá</th>
                                        <th className="font-bold py-2 px-3 border border-slate-200">Cargo</th>
                                        <th className="font-bold py-2 px-3 border border-slate-200 text-center">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCreds.map(c => (
                                        <tr key={c.id}>
                                            <td className="py-2 px-3 border border-slate-200 text-slate-700">{c.document}</td>
                                            <td className="py-2 px-3 border border-slate-200 text-slate-900 font-bold">{c.fullName}</td>
                                            <td className="py-2 px-3 border border-slate-200 text-slate-600">{c.badgeName}</td>
                                            <td className="py-2 px-3 border border-slate-200 text-slate-600">{c.position}</td>
                                            <td className="py-2 px-3 border border-slate-200 text-center">
                                                <button 
                                                    onClick={() => setAddedCreds(prev => prev.filter(x => x.id !== c.id))}
                                                    className="text-red-500 hover:text-red-700 p-1"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="space-y-4 text-sm font-bold text-slate-900 leading-relaxed pt-8 border-t border-slate-100">
                    <p>Confirmo a veracidade das informações enviadas por este canal e declaro estar de acordo com as regras estabelecidas pelo evento.</p>
                </div>

                <div className="flex items-center justify-between pt-4">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setAgreed(!agreed)}
                            className={cn(
                                "w-6 h-6 rounded border flex items-center justify-center transition-colors",
                                agreed ? "bg-white border-slate-300 text-slate-800" : "bg-white border-slate-300 text-transparent"
                            )}     
                        >
                            <Check size={16} />
                        </button>
                        <label onClick={() => setAgreed(!agreed)} className="font-bold text-slate-800 text-sm cursor-pointer select-none">Declaro estar de acordo</label>
                    </div>
                    <button 
                        onClick={() => {
                            if (activeCredConfig?.format !== 'free' && filteredCreds.length > limitAmount) {
                                alert("Você excedeu o limite de credenciais permitidas.");
                            } else {
                                onFinish();
                            }
                        }} 
                        disabled={!agreed}
                        className={cn(
                            "px-10 py-3 rounded-lg font-bold text-lg transition-all",
                            agreed ? "bg-[#00D26A] text-white hover:bg-[#00b85c] shadow-lg shadow-emerald-200" : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        )}
                    >
                        Finalizar
                    </button>
                </div>
            </div>
        </div>
    );
};

const PortalHeader = ({ exhibitor, event, activeNotifications, onBack }: any) => {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white/70 backdrop-blur-xl border-b border-white/20 flex items-center justify-between px-4 md:px-8 z-[120] shadow-sm">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0">
                        <Building2 size={20} />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-black tracking-tight text-slate-800 leading-none truncate">Portal do Expositor</span>
                        <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider truncate">{event?.name?.pt || 'Feira Expo 2025'}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 md:gap-6">
                <div className="relative group hidden md:block">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    <input 
                        type="text"
                        placeholder="Pesquisar..."
                        className="bg-slate-100/50 border-none rounded-2xl py-2.5 pl-11 pr-4 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 w-64 transition-all"
                    />
                </div>
                
                <div className="flex items-center gap-2 md:gap-3">
                    <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all relative group">
                        <Bell size={20} className="group-hover:rotate-12 transition-transform" />
                        {activeNotifications?.length > 0 && (
                            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>
                    <div className="flex items-center gap-3 p-1 md:pr-3 bg-slate-100/50 rounded-xl border border-slate-100 hover:bg-slate-100 transition-all cursor-pointer group">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-slate-500 font-black text-xs shadow-sm group-hover:scale-105 transition-transform shrink-0">
                            {exhibitor?.name?.charAt(0) || 'E'}
                        </div>
                        <span className="text-xs font-black text-slate-700 hidden md:block">{exhibitor?.name?.split(' ')[0] || 'Expositor'}</span>
                    </div>
                    {/* Sair do portal */}
                    <button 
                        onClick={onBack}
                        className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold text-xs transition-colors cursor-pointer shrink-0 ml-1"
                        title="Sair do Portal"
                    >
                        <ArrowLeft size={16} />
                        <span>Sair</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

const FloatingTopMenu = ({ items, activeTab, setActiveTab, renderMenuIcon, getTabLabel, onBack, menuCategories }: any) => {
    const categories = menuCategories || ['Geral', 'Espaço', 'Comercial', 'Conta'];
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const [isHovering, setIsHovering] = React.useState(false);
    const scrollSpeed = 15;
    
    const formatMenuLabel = (label: string) => {
        if (!label) return '';
        const parts = label.split(' ');
        if (parts.length <= 1) return label;
        if (parts.length === 2) return `${parts[0]}\n${parts[1]}`;
        if (parts.length === 3) {
            if (parts[1].length <= 2) {
                return `${parts[0]} ${parts[1]}\n${parts[2]}`;
            }
            return `${parts[0]}\n${parts[1]} ${parts[2]}`;
        }
        const mid = Math.ceil(parts.length / 2);
        return `${parts.slice(0, mid).join(' ')}\n${parts.slice(mid).join(' ')}`;
    };

    React.useEffect(() => {
        const scrollContainer = scrollRef.current;
        if (!scrollContainer) return;

        let animationFrameId: number;
        let mouseX = 0;

        const handleMouseMove = (e: MouseEvent) => {
            const rect = scrollContainer.getBoundingClientRect();
            mouseX = e.clientX - rect.left;
        };

        const updateScroll = () => {
            if (isHovering && scrollContainer) {
                const rect = scrollContainer.getBoundingClientRect();
                const edgeSize = 120; // proximity active zone
                const maxScrollSpeed = 12;

                if (mouseX < edgeSize) {
                    const intensity = (edgeSize - mouseX) / edgeSize;
                    scrollContainer.scrollLeft -= intensity * maxScrollSpeed;
                } else if (mouseX > rect.width - edgeSize) {
                    const intensity = (mouseX - (rect.width - edgeSize)) / edgeSize;
                    scrollContainer.scrollLeft += intensity * maxScrollSpeed;
                }
            }
            animationFrameId = requestAnimationFrame(updateScroll);
        };

        window.addEventListener('mousemove', handleMouseMove);
        animationFrameId = requestAnimationFrame(updateScroll);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(animationFrameId);
        };
    }, [isHovering]);

    // Filter items and prepare them with their categories
    const allItems: any[] = [];
    const categorisedIds = new Set<string>();
    
    if (categories && categories.length > 0) {
        categories.forEach((cat: string) => {
            const catItems = items.filter((item: any) => item.category === cat);
            if (catItems.length > 0) {
                if (allItems.length > 0) allItems.push({ type: 'separator' });
                catItems.forEach((item: any) => {
                    allItems.push({ ...item, type: 'item' });
                    categorisedIds.add(item.id);
                });
            }
        });
        
        // Add any remaining uncategorised items
        const uncategorised = items.filter((item: any) => !categorisedIds.has(item.id));
        if (uncategorised.length > 0) {
            if (allItems.length > 0) allItems.push({ type: 'separator' });
            uncategorised.forEach((item: any) => allItems.push({ ...item, type: 'item' }));
        }
    } else {
        // No categories at all - just render sequentially
        items.forEach((item: any) => allItems.push({ ...item, type: 'item' }));
    }

    return (
        <div className="fixed top-20 left-4 right-4 md:left-1/2 md:-translate-x-1/2 z-[130] md:z-[110] flex items-center justify-center pointer-events-none">
            <motion.div 
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-white/95 backdrop-blur-3xl border border-white/50 p-2 rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.18)] flex items-center gap-0 overflow-hidden max-w-full pointer-events-auto"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
            >
                <div 
                    ref={scrollRef}
                    className="flex items-center px-2 overflow-x-auto custom-scrollbar-hide scroll-smooth relative"
                    onWheel={(e) => {
                        if (scrollRef.current) {
                            scrollRef.current.scrollLeft += e.deltaY;
                        }
                    }}
                >
                    <div className="flex items-center gap-0.5 h-16 md:h-20">
                        {allItems.map((item: any, idx: number) => {
                            if (item.type === 'separator') {
                                return <div key={`sep-${idx}`} className="w-[1px] h-8 bg-slate-200/60 mx-1 shrink-0 hidden md:block" />;
                            }
                            
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={`${item.id}-${idx}`}
                                    onClick={() => setActiveTab(item.id)}
                                    className="relative group px-1 md:px-3 py-1 flex flex-col items-center justify-center gap-1 transition-all duration-300 shrink-0 min-w-[70px] md:min-w-[84px] h-full"
                                >
                                    {/* Mac-style lighting/glow */}
                                    <div className={cn(
                                        "absolute inset-0 bg-emerald-500/0 rounded-2xl blur-xl transition-all duration-700 group-hover:bg-emerald-500/10",
                                        isActive && "bg-emerald-500/20"
                                    )} />
                                    
                                    <motion.div
                                        whileHover={{ scale: 1.1, y: -4 }}
                                        whileTap={{ scale: 0.95 }}
                                        className={cn(
                                            "relative z-10 w-10 h-10 md:w-11 md:h-11 rounded-2xl flex items-center justify-center transition-all duration-500",
                                            isActive 
                                                ? "bg-slate-900 text-white shadow-[0_8px_16px_rgba(0,0,0,0.15)] ring-4 ring-slate-900/5" 
                                                : "bg-white/40 text-slate-500 group-hover:text-slate-900 group-hover:bg-white group-hover:shadow-md border border-transparent hover:border-slate-100"
                                        )}
                                    >
                                        {renderMenuIcon(item.icon, isActive ? 'white' : 'black', isActive)}
                                    </motion.div>
                                    
                                    <span className={cn(
                                        "text-[8px] md:text-[9px] font-black uppercase tracking-widest transition-all duration-300 transform text-center w-full px-1 whitespace-pre-line leading-none h-[20px] md:h-[24px] flex items-center justify-center",
                                        isActive 
                                            ? "text-slate-900 opacity-100 translate-y-0" 
                                            : "hidden md:block text-slate-400 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0"
                                    )}>
                                        {formatMenuLabel(getTabLabel(item.id))}
                                    </span>

                                    {isActive && (
                                        <motion.div 
                                            layoutId="activeTabIndicator"
                                            className="absolute -bottom-1 w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default function ExhibitorPortal({ exhibitor, event, onBack, isExhibitorAdmin = true, loggedInEmail = '' }: any) {
  const [menuType, setMenuType] = useState<'sidebar' | 'floating'>(event?.menuType || 'sidebar');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // --- USER MANAGEMENT STATES & HANDLERS ---
  const [localExhibitor, setLocalExhibitor] = useState(exhibitor);
  const [portalUsers, setPortalUsers] = useState<any[]>(() => {
    return exhibitor?.portalUsers || [];
  });
  const [accessUsers, setAccessUsers] = useState<any[]>(() => {
    return exhibitor?.accessUsers || [];
  });

  const [showUserForm, setShowUserForm] = useState(false);
  const [editingPortalUser, setEditingPortalUser] = useState<any | null>(null);
  const [userFormData, setUserFormData] = useState({
    fullName: '',
    email: '',
    whatsapp: '',
    active: 'SIM'
  });

  const [showEmailSimulation, setShowEmailSimulation] = useState(false);
  const [sentEmailPreviewUser, setSentEmailPreviewUser] = useState<any | null>(null);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const persistExhibitor = (updatedEx: any) => {
    setLocalExhibitor(updatedEx);
    if (!event?.id) return;
    try {
      const savedExhibitors = localStorage.getItem(`event-exhibitors-${event.id}`);
      if (savedExhibitors) {
        const list = JSON.parse(savedExhibitors);
        const updatedList = list.map((ex: any) => ex.id === updatedEx.id ? updatedEx : ex);
        localStorage.setItem(`event-exhibitors-${event.id}`, JSON.stringify(updatedList));
      } else {
        localStorage.setItem(`event-exhibitors-${event.id}`, JSON.stringify([updatedEx]));
      }
    } catch (e) {
      console.error("Error persisting exhibitor update:", e);
    }
  };

  const handleEditUserClick = (user: any, isAccessUser: boolean) => {
    if (!isExhibitorAdmin) {
      alert("Apenas usuários administradores têm permissão para editar.");
      return;
    }
    if (isAccessUser) {
      setEditingPortalUser({ ...user, isAccessUser: true });
      setUserFormData({
        fullName: user.name || 'Administrador Principal',
        email: user.username || user.email || '',
        whatsapp: user.phone || user.whatsapp || '',
        active: user.active !== false ? 'SIM' : 'NÃO'
      });
    } else {
      setEditingPortalUser({ ...user, isAccessUser: false });
      setUserFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        whatsapp: user.whatsapp || '',
        active: user.active || 'SIM'
      });
    }
    setShowUserForm(true);
  };

  const handleSavePortalUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userFormData.fullName || !userFormData.email || !userFormData.whatsapp) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    let updatedPortalUsers = [...portalUsers];
    let updatedAccessUsers = [...accessUsers];
    let savedUser: any = null;

    if (editingPortalUser) {
      if (editingPortalUser.isAccessUser) {
        // Edit accessUser
        updatedAccessUsers = updatedAccessUsers.map(u => {
          if (u.id === editingPortalUser.id) {
            const updated = {
              ...u,
              name: userFormData.fullName,
              username: userFormData.email,
              email: userFormData.email,
              phone: userFormData.whatsapp,
              active: userFormData.active === 'SIM'
            };
            savedUser = updated;
            return updated;
          }
          return u;
        });
        setAccessUsers(updatedAccessUsers);
      } else {
        // Edit portalUser
        updatedPortalUsers = updatedPortalUsers.map(u => {
          if (u.id === editingPortalUser.id) {
            const updated = {
              ...u,
              fullName: userFormData.fullName,
              email: userFormData.email,
              whatsapp: userFormData.whatsapp,
              active: userFormData.active
            };
            savedUser = updated;
            return updated;
          }
          return u;
        });
        setPortalUsers(updatedPortalUsers);
      }
    } else {
      // Create new portalUser
      const newId = 'pu-' + Math.random().toString(36).substr(2, 5);
      const newUser = {
        id: newId,
        fullName: userFormData.fullName,
        email: userFormData.email,
        whatsapp: userFormData.whatsapp,
        active: userFormData.active,
        createdAt: new Date().toISOString()
      };
      savedUser = newUser;
      updatedPortalUsers.push(newUser);
      setPortalUsers(updatedPortalUsers);
    }

    const updatedEx = {
      ...localExhibitor,
      accessUsers: updatedAccessUsers,
      portalUsers: updatedPortalUsers
    };
    persistExhibitor(updatedEx);

    setShowUserForm(false);
    setEditingPortalUser(null);
    setUserFormData({
      fullName: '',
      email: '',
      whatsapp: '',
      active: 'SIM'
    });

    // Show success dialog with simulation
    setSentEmailPreviewUser(savedUser);
    setEmailStatus('idle');
    setShowEmailSimulation(true);
  };

  const handleSendAccessEmailSimulated = (user: any) => {
    setSentEmailPreviewUser(user);
    setEmailStatus('idle');
    setShowEmailSimulation(true);
  };

  const executeSendAccessEmailSimulated = () => {
    setEmailStatus('sending');
    setTimeout(() => {
      setEmailStatus('sent');
    }, 1200);
  };

  const getTabLabel = (tabId: string) => {
    let searchId = tabId;
    if (searchId === 'Central de Atendimento' || searchId === 'Central de atendimento') {
      searchId = 'Suporte';
    }
    if (searchId === 'Manual' || searchId === 'Manual do Expositor' || searchId === 'Manuais') {
      searchId = 'Downloads';
    }
    const item = (event?.menuLayout || []).find((m: any) => {
      const mid = m.originalId || m;
      return mid === searchId || 
             (searchId === 'Suporte' && (mid === 'Central de Atendimento' || mid === 'Central de atendimento')) || 
             (searchId === 'Downloads' && (mid === 'Manual' || mid === 'Manual do Expositor' || mid === 'Manuais'));
    });
    
    let label = item?.label || tabId;
    if (label === 'Central de Atendimento' || label === 'Central de atendimento') {
      label = 'Suporte';
    }

    // Tradução automática baseada no portalLanguage
    const normalizedKey = label.trim();
    const translations: Record<string, Record<'pt' | 'en' | 'es', string>> = {
      'Home': { pt: 'Home', en: 'Home', es: 'Inicio' },
      'Início': { pt: 'Início', en: 'Home', es: 'Inicio' },
      'Onboarding': { pt: 'Onboarding', en: 'Onboarding', es: 'Onboarding' },
      'Pedidos': { pt: 'Pedidos', en: 'Orders', es: 'Pedidos' },
      'Tarefas': { pt: 'Tarefas', en: 'Tasks', es: 'Tareas' },
      'Serviços Oficiais': { pt: 'Serviços Oficiais', en: 'Official Services', es: 'Servicios Oficiales' },
      'Projetos': { pt: 'Acompanhe seu projeto', en: 'Track your project', es: 'Proyecto' },
      'Acompanhe seu projeto': { pt: 'Acompanhe seu projeto', en: 'Track your project', es: 'Proyecto' },
      'Downloads': { pt: 'Downloads', en: 'Downloads', es: 'Descargas' },
      'Convites': { pt: 'Convites', en: 'Invitations', es: 'Invitaciones' },
      'Coletor de Contatos': { pt: 'Coletor de Contatos', en: 'Leads Collector', es: 'Colector de Contactos' },
      'Suporte': { pt: 'Suporte', en: 'Support', es: 'Soporte' },
      'Central de Atendimento': { pt: 'Suporte', en: 'Support', es: 'Soporte' },
      'Empresa': { pt: 'Empresa', en: 'Company', es: 'Empresa' },
      'Credenciamento': { pt: 'Credenciamento', en: 'Credentials', es: 'Acreditación' },
      'Cronograma': { pt: 'Cronograma', en: 'Schedule', es: 'Cronograma' },
      'Planta & Estantes': { pt: 'Acompanhe seu projeto', en: 'Track your project', es: 'Proyecto' },
      'Documentos': { pt: 'Documentos', en: 'Documents', es: 'Documentos' },
      'Serviços': { pt: 'Serviços', en: 'Services', es: 'Servicios' },
      'Configurações': { pt: 'Configurações', en: 'Settings', es: 'Configuración' },
      'Central de atendimento': { pt: 'Suporte', en: 'Support', es: 'Soporte' },
      'Notificações': { pt: 'Notificações', en: 'Notifications', es: 'Notificaciones' },
      'Usuarios': { pt: 'Usuários', en: 'Users', es: 'Usuarios' },
      'Usuários': { pt: 'Usuários', en: 'Users', es: 'Usuarios' }
    };

    if (translations[normalizedKey]) {
      return translations[normalizedKey][portalLanguage] || label;
    }
    return label;
  };

const renderMenuIcon = (iconName: string, iconColor: 'white' | 'black', isActive: boolean) => {
    if (!iconName) return null;
    if (iconName.startsWith('data:image/')) {
      return (
        <img 
          src={iconName} 
          className="w-[18px] h-[18px] object-contain shrink-0 transition-opacity hover:opacity-80" 
          alt="" 
        />
      );
    }
    const LucideIcon = iconMap[iconName] || Layers;
    
    let colorClass = 'text-slate-400 group-hover:text-slate-600';
    if (isActive) {
      colorClass = 'text-emerald-500';
    }
    return <LucideIcon size={18} className={cn(colorClass, "shrink-0 transition-colors")} />;
  };

  const [portalLanguage, setPortalLanguage] = useState<'pt' | 'en' | 'es'>('pt');

  const getYoutubeEmbedUrl = (urlStr: string) => {
    if (!urlStr) return '';
    try {
      let trimmed = urlStr.trim();
      if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
        trimmed = 'https://' + trimmed;
      }
      
      let videoId = '';
      
      if (trimmed.includes('youtube.com/embed/')) {
        return trimmed;
      }
      
      if (trimmed.includes('youtube.com/shorts/')) {
        const parts = trimmed.split('youtube.com/shorts/');
        if (parts[1]) {
          videoId = parts[1].split(/[?#]/)[0];
        }
      }
      else if (trimmed.includes('youtube.com/live/')) {
        const parts = trimmed.split('youtube.com/live/');
        if (parts[1]) {
          videoId = parts[1].split(/[?#]/)[0];
        }
      }
      else if (trimmed.includes('youtube.com/watch')) {
        const urlObj = new URL(trimmed);
        videoId = urlObj.searchParams.get('v') || '';
      } else if (trimmed.includes('youtu.be/')) {
        const parts = trimmed.split('youtu.be/');
        if (parts[1]) {
          videoId = parts[1].split(/[?#]/)[0];
        }
      } else if (trimmed.includes('youtube.com/v/')) {
        const parts = trimmed.split('youtube.com/v/');
        if (parts[1]) {
          videoId = parts[1].split(/[?#]/)[0];
        }
      }
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    } catch (e) {
      console.error(e);
    }
    
    const match = urlStr.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
    return match ? `https://www.youtube.com/embed/${match[1]}` : urlStr;
  };

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [activeTab, setActiveTab] = useState('Home');
  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [listFilter, setListFilter] = useState<'Todos' | 'Obrigatórios' | 'Preenchidos' | 'Não Preenchidos'>('Todos');
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [isVerDetalhesOpen, setIsVerDetalhesOpen] = useState(false);
  const [projectSubmissions, setProjectSubmissions] = useState<any[]>(() => {
    const saved = localStorage.getItem('project_submissions');
    if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
    }
    return [
        { id: 'proj-1', title: 'Projeto Planta Baixa (Mobiliário e Cotas)', allowedTypes: ['PDF', 'DWG'], fileName: 'planta_baixa_v2.dwg', status: 'Aprovado', uploadedAt: '12/08/2026 14:32' },
        { id: 'proj-2', title: 'Projeto Elétrico e Hidráulico', allowedTypes: ['PDF'], fileName: 'eletrico_final.pdf', status: 'Aprovado', uploadedAt: '12/08/2026 14:35' },
        { id: 'proj-3', title: 'ART / RRT de Montagem (CAU/CREA)', allowedTypes: ['PDF', 'JPEG', 'PNG'], fileName: 'art_crea_firmada.pdf', status: 'Aprovado', uploadedAt: '12/08/2026 15:01' }
    ];
  });
  const [montadora, setMontadora] = useState<any>(() => {
    const saved = localStorage.getItem('indicated_montadora');
    return saved ? JSON.parse(saved) : null;
  });
  
  // --- STATE FOR DISMISSED / READ NOTIFICATIONS (REAL-TIME READ & REMOVAL) ---
  const [readNotifs, setReadNotifs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`read_notifs_${event?.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const markAsRead = (notifId: string) => {
    const updated = [...readNotifs, notifId];
    setReadNotifs(updated);
    try {
      localStorage.setItem(`read_notifs_${event?.id}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const activeNotifications = (event?.comunicados || []).filter((n: any) => !readNotifs.includes(n.id || n.title));

  // --- TUTORIAL SYSTEM STATE & LOGIC ---
  const [showTutorial, setShowTutorial] = useState(false);
  const [currentTutorialStepIndex, setCurrentTutorialStepIndex] = useState(-1); // -1 is Welcome Screen

  useEffect(() => {
    const tutorialConfig = event?.tutorial;
    if (tutorialConfig?.isActive !== false) {
      const hasSeen = localStorage.getItem(`seen_tutorial_${event?.id}_${exhibitor?.id}`);
      if (!hasSeen) {
        setShowTutorial(true);
        setCurrentTutorialStepIndex(-1);
      }
    }
  }, [event?.tutorial, event?.id, exhibitor?.id]);

  const handleSkipTutorial = () => {
    setShowTutorial(false);
    localStorage.setItem(`seen_tutorial_${event?.id}_${exhibitor?.id}`, 'true');
  };

  const handleNextTutorialStep = () => {
    const steps = event?.tutorial?.steps || [];
    if (currentTutorialStepIndex < steps.length - 1) {
      const nextIndex = currentTutorialStepIndex + 1;
      setCurrentTutorialStepIndex(nextIndex);
      const nextStep = steps[nextIndex];
      if (nextStep && nextStep.targetMenu) {
        setActiveTab(nextStep.targetMenu);
      }
    } else {
      handleSkipTutorial();
    }
  };

  const handlePrevTutorialStep = () => {
    if (currentTutorialStepIndex > -1) {
      const prevIndex = currentTutorialStepIndex - 1;
      setCurrentTutorialStepIndex(prevIndex);
      const steps = event?.tutorial?.steps || [];
      if (prevIndex >= 0) {
        const prevStep = steps[prevIndex];
        if (prevStep && prevStep.targetMenu) {
          setActiveTab(prevStep.targetMenu);
        }
      } else {
        setActiveTab('Home');
      }
    }
  };

  // --- TAREFAS / GAMIFICATION PERSISTENT STATE ---
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`completed_tasks_${event?.id}_${exhibitor?.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleTaskCompleted = (taskId: string) => {
    const isCompleted = completedTaskIds.includes(taskId);
    let updated;
    if (isCompleted) {
      updated = completedTaskIds.filter(id => id !== taskId);
    } else {
      updated = [...completedTaskIds, taskId];
    }
    setCompletedTaskIds(updated);
    try {
      localStorage.setItem(`completed_tasks_${event?.id}_${exhibitor?.id}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const isTaskCompleted = (task: any) => {
    if (task.formId) {
      return formStates[task.formId] === 'done';
    }
    return completedTaskIds.includes(task.id);
  };
  
  // Form Wizard State
  const [formStep, setFormStep] = useState(1);
  const [selectedProviderType, setSelectedProviderType] = useState<string | null>(null);
  const [selectedOfficialAssembler, setSelectedOfficialAssembler] = useState<any>(null);
  const [agreed, setAgreed] = useState(false);

  const rawForms = event?.forms || [];
  const [formStates, setFormStates] = useState<Record<string, string>>({});

  const getFormTitle = (f: any) => {
      if (typeof f.title === 'string' && f.title && !f.title.includes('Formulário')) return f.title;
      const name = typeof f.name === 'string' ? f.name : (f.name?.pt || f.name?.en || f.name?.es);
      return name || f.typeName || 'Formulário';
  };

  const forms = rawForms.map((f: any, i: number) => {
      const column = formStates[f.id] || 'todo';
      const displayTitle = getFormTitle(f);
      return {
          ...f,
          id: f.id,
          column,
          title: `${(i + 1).toString().padStart(2, '0')}. ${displayTitle}`,
          rawTitle: displayTitle,
          deadline: f.deadline || '31/12/2026',
          status: f.isRequired ? 'Obrigatório' : 'Opcional',
          isRequired: f.isRequired
      };
  });

  const filteredForms = forms.filter((f: any) => {
    if (searchQuery && !f.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (viewMode === 'list') {
      if (listFilter === 'Obrigatórios' && !f.isRequired) return false;
      if (listFilter === 'Preenchidos' && f.column === 'done') return true;
      if (listFilter === 'Não Preenchidos' && f.column !== 'done') return true;
      if (listFilter === 'Todos') return true;
      return false;
    }
    return true;
  });

  const todoForms = filteredForms.filter((f: any) => f.column === 'todo');
  const doingForms = filteredForms.filter((f: any) => f.column === 'doing');
  const doneForms = filteredForms.filter((f: any) => f.column === 'done');

  const handleOpenForm = (form: any) => {
    setSelectedForm(form);
    setFormStep(1);
    setSelectedProviderType(null);
    const firstAssembler = (form.officialAssemblers && form.officialAssemblers.length > 0)
      ? form.officialAssemblers[0]
      : (form.officialAssembler && form.officialAssembler.cnpj ? form.officialAssembler : null);
    setSelectedOfficialAssembler(firstAssembler);
    setAgreed(false);
    
    // Only move to 'doing' if it's currently 'todo'
    if ((formStates[form.id] || 'todo') === 'todo') {
       setFormStates(prev => ({ ...prev, [form.id]: 'doing' }));
    }
  };

  const handleFinishForm = () => {
    if (selectedForm) {
      setFormStates(prev => ({ ...prev, [selectedForm.id]: 'done' }));
      
      const formNameStr = selectedForm.name?.pt || '';
      if (selectedForm.type === 'credenciamento-montadora' || formNameStr.toLowerCase().includes('montadora')) {
        const montadoraData = {
          name: 'Tech House Tecnologia em Eventos',
          responsavel: 'Felipe Sales',
          projeto3d: 'Aguardando envio',
          prazo: '12 set 2025'
        };
        setMontadora(montadoraData);
        localStorage.setItem('indicated_montadora', JSON.stringify(montadoraData));
      }
      
      setSelectedForm(null);
      setFormStep(1);
    }
  };

  const handleIndicateMontadora = () => {
    const rawForms = event?.forms || [];
    const montadoraForm = rawForms.find((f: any) => f.type === 'credenciamento-montadora' || f.name?.pt?.toLowerCase().includes('montadora'));
    if (montadoraForm) {
      setSelectedForm(montadoraForm);
      setFormStep(1);
    } else {
      const virtualForm = {
        id: 'virtual-montadora-form',
        type: 'credenciamento-montadora',
        name: { pt: 'Cadastro de Montadora', en: 'Contractor Registration', es: 'Registro de Montadora' },
        steps: [
          {
            title: { pt: 'Dados da Montadora', en: 'Contractor Info', es: 'Datos de la Montadora' },
            fields: [
              { label: 'Razão Social', type: 'text', required: true },
              { label: 'CNPJ', type: 'text', required: true },
              { label: 'E-mail de Contato', type: 'email', required: true },
              { label: 'Telefone / WhatsApp', type: 'text', required: true },
              { label: 'Nome do Responsável', type: 'text', required: true }
            ]
          }
        ]
      };
      setSelectedForm(virtualForm);
      setFormStep(1);
    }
  };

  // Maps backend service Types to standardized labels
  const getProviderTypeProps = (type: string = '') => {
    const typeStr = String(type || '').toLowerCase();
    if (typeStr.includes('oficial')) return { title: type || '', desc: 'Você escolhe o Prestador de Serviço indicado pela Organização' };
    if (typeStr.includes('terceirizada') || typeStr.includes('terceirizado')) return { title: type || '', desc: 'Você indica o Prestador de Serviço de sua preferência' };
    if (typeStr.includes('própria')) return { title: type || '', desc: 'Você é o prestador de serviço' };
    return { title: type || '', desc: 'Prestador de Serviço' };
  };

  const menuCategories = React.useMemo(() => {
    if (event?.menuCategories) {
      return event.menuCategories;
    }
    return ['Geral', 'Espaço', 'Comercial', 'Conta'];
  }, [event?.menuCategories]);

  const getDefaultCategoryForId = (id: string) => {
    const defaultCats: Record<string, string> = {
      'Home': 'Geral',
      'Onboarding': 'Geral',
      'Tarefas': 'Geral',
      'Downloads': 'Geral',
      'Manuais': 'Geral',
      'Projetos': 'Espaço',
      'Credenciais': 'Espaço',
      'Serviços Oficiais': 'Espaço',
      'Pedidos': 'Comercial',
      'Convites': 'Comercial',
      'Coletor de Contatos': 'Comercial',
      'Empresa': 'Conta',
      'Suporte': 'Conta',
      'Central de Atendimento': 'Conta',
      'Notificações': 'Geral'
    };
    return defaultCats[id] || 'Geral';
  };

  const menuItems = React.useMemo(() => {
    const layout = event?.menuLayout || [];
    let items = [];
    if (layout.length === 0) {
      // Fallback to standard default layout if no configuration exists
      items = [
        { id: 'Home', label: 'Dashboard', icon: 'Home', category: 'Geral' },
        { id: 'Onboarding', label: 'Onboarding', icon: 'Rocket', category: 'Geral' },
        { id: 'Tarefas', label: 'Cronograma', icon: 'CheckSquare', category: 'Geral' },
        { id: 'Downloads', label: 'Documentos', icon: 'FileText', category: 'Geral' },
        { id: 'Projetos', label: 'Acompanhe seu projeto', icon: 'LayoutGrid', category: 'Espaço' },
        { id: 'Credenciais', label: 'Credenciamento', icon: 'Users', category: 'Espaço' },
        { id: 'Serviços Oficiais', label: 'Serviços', icon: 'Wrench', category: 'Espaço' },
        { id: 'Pedidos', label: 'Pedidos', icon: 'ShoppingCart', category: 'Comercial' },
        { id: 'Convites', label: 'Convites', icon: 'Ticket', category: 'Comercial' },
        { id: 'Coletor de Contatos', label: 'Coletor', icon: 'Smartphone', category: 'Comercial' },
        { id: 'Empresa', label: 'Empresa', icon: 'Building2', category: 'Conta' },
        { id: 'Suporte', label: 'Configurações', icon: 'Headphones', category: 'Conta' },
      ];
    } else {
      items = layout
        .filter((item: any) => !item.disabled)
        .map((item: any) => {
          const id = item.originalId || item.id;
          return {
            id: id,
            label: item.label || id,
            icon: item.icon || 'LayoutGrid',
            category: item.category || getDefaultCategoryForId(id)
          };
        });
    }

    if (!items.some((item: any) => item.id === 'Usuarios')) {
      items.push({ id: 'Usuarios', label: 'Usuários', icon: 'Users', category: 'Conta' });
    }

    return items;
  }, [event?.menuLayout]);

  return (
    <div className="fixed inset-0 z-50 min-h-screen bg-[#F8FAFC] flex flex-col w-screen overflow-hidden text-slate-900">
        <div className="flex flex-1 h-full w-full relative">
            {/* Conditional Floating Header & Menu */}
            {menuType === 'floating' && (
                <>
                    <PortalHeader 
                        exhibitor={exhibitor}
                        event={event}
                        activeNotifications={activeNotifications}
                        onBack={onBack}
                    />
                    <FloatingTopMenu 
                        items={menuItems}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        renderMenuIcon={renderMenuIcon}
                        getTabLabel={getTabLabel}
                        onBack={onBack}
                        menuCategories={menuCategories}
                    />
                </>
            )}

            {/* Sidebar */}
            {menuType === 'sidebar' && (
                <>
                    {/* Mobile Sidebar Backdrop */}
                    <div 
                        className={cn(
                            "fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[140] md:hidden transition-opacity duration-300",
                            isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                        )} 
                        onClick={() => setIsMobileMenuOpen(false)} 
                    />

                    <div className={cn(
                        "w-64 bg-white flex flex-col shrink-0 min-h-screen border-r border-slate-100",
                        "fixed md:static inset-y-0 left-0 transform transition-transform duration-300 ease-in-out md:translate-x-0 z-[150] md:z-10",
                        isMobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
                    )}>
                        <div className="h-20 flex items-center px-6 mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                                    <Building2 size={18} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-black tracking-tight text-slate-800 leading-none">Portal do Expositor</span>
                                    <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{event?.name?.pt || 'Feira Expo 2025'}</span>
                                </div>
                            </div>
                            {/* Close button for mobile */}
                            <button 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="md:hidden ml-auto text-slate-400 p-2"
                            >
                                <ChevronLeft size={24} />
                            </button>
                        </div>

                        <div className="flex-1 px-4 space-y-8 overflow-y-auto pb-10 custom-scrollbar">
                            {(() => {
                                if (menuCategories.length === 0) {
                                    return (
                                        <div className="space-y-1">
                                            {menuItems.map((item, idx) => {
                                                const isActive = activeTab === item.id;
                                                return (
                                                    <button 
                                                        key={`${item.id}-${idx}`}
                                                        onClick={() => {
                                                            setActiveTab(item.id);
                                                            setIsMobileMenuOpen(false);
                                                        }}
                                                        className={cn(
                                                            "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold transition-all rounded-xl group text-left",
                                                            isActive 
                                                              ? "bg-emerald-50 text-emerald-600" 
                                                              : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                                                        )}
                                                    >
                                                        {renderMenuIcon(item.icon, 'black', isActive)}
                                                        <span className="text-left flex-1">{getTabLabel(item.id)}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    );
                                }

                                const categorisedIds = new Set(
                                    menuCategories.flatMap((cat: string) => 
                                        menuItems.filter(item => item.category === cat).map(item => item.id)
                                    )
                                );
                                const uncategorisedItems = menuItems.filter(item => !categorisedIds.has(item.id));

                                return (
                                    <>
                                        {menuCategories.map((category: string) => {
                                            const catItems = menuItems.filter(item => item.category === category);
                                            if (catItems.length === 0) return null;
                                            return (
                                                <div key={category} className="space-y-1 mb-6">
                                                    <h3 className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">{category}</h3>
                                                    {catItems.map((item, idx) => {
                                                        const isActive = activeTab === item.id;
                                                        return (
                                                            <button 
                                                                key={`${item.id}-${idx}`}
                                                                onClick={() => {
                                                                    setActiveTab(item.id);
                                                                    setIsMobileMenuOpen(false);
                                                                }}
                                                                className={cn(
                                                                    "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold transition-all rounded-xl group text-left",
                                                                    isActive 
                                                                      ? "bg-emerald-50 text-emerald-600" 
                                                                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                                                                )}
                                                            >
                                                                {renderMenuIcon(item.icon, 'black', isActive)}
                                                                <span className="text-left flex-1">{getTabLabel(item.id)}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        })}

                                        {uncategorisedItems.length > 0 && (
                                            <div className="space-y-1 mb-6">
                                                <h3 className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">Outros</h3>
                                                {uncategorisedItems.map((item, idx) => {
                                                    const isActive = activeTab === item.id;
                                                    return (
                                                        <button 
                                                            key={`${item.id}-${idx}`}
                                                            onClick={() => {
                                                                setActiveTab(item.id);
                                                                setIsMobileMenuOpen(false);
                                                            }}
                                                            className={cn(
                                                                "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold transition-all rounded-xl group text-left",
                                                                isActive 
                                                                  ? "bg-emerald-50 text-emerald-600" 
                                                                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                                                            )}
                                                        >
                                                            {renderMenuIcon(item.icon, 'black', isActive)}
                                                            <span className="text-left flex-1">{getTabLabel(item.id)}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </>
                                );
                            })()}
                        </div>

                        <div className="p-4 border-t border-slate-50">
                            <button onClick={onBack} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">
                                <ArrowLeft size={18} />
                                Sair do Portal
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Main Content */}
            <div className={cn(
                "flex-1 flex flex-col relative overflow-hidden transition-all duration-500",
                menuType === 'floating' ? "pt-40 md:pt-44 pb-8" : ""
            )}>
                {/* Header / Top Bar (Hidden in Floating mode) */}
                {menuType === 'sidebar' && (
                    <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-8 shrink-0">
                        <div className="flex items-center gap-3 md:gap-2">
                            {/* Mobile Hamburger Menu */}
                            <button 
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="md:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
                            >
                                <Menu size={24} />
                            </button>

                            <div className="flex items-center gap-2 text-[13px] font-bold">
                                <span className="hidden sm:inline text-slate-400">Espaço</span>
                                <ChevronRight size={14} className="hidden sm:inline text-slate-300" />
                                <span className="text-slate-900 truncate max-w-[150px] sm:max-w-none">{getTabLabel(activeTab)}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 md:gap-6">
                            <div className="hidden md:flex relative group">
                                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input 
                                    type="text"
                                    placeholder="Buscar..."
                                    className="bg-slate-50 border-none rounded-2xl py-2.5 pl-11 pr-4 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 w-64 transition-all"
                                />
                            </div>
                            <div className="flex items-center gap-2 md:gap-3">
                                <button className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all relative">
                                    <Bell size={20} />
                                    {activeNotifications.length > 0 && (
                                        <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white"></span>
                                    )}
                                </button>
                                <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black text-sm cursor-pointer hover:bg-slate-200 transition-all border border-slate-200">
                                    {exhibitor?.name?.charAt(0) || 'E'}
                                </div>
                                <button 
                                    onClick={onBack}
                                    className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold text-xs transition-colors cursor-pointer shrink-0 ml-1"
                                    title="Sair do Portal"
                                >
                                    <ArrowLeft size={16} />
                                    <span className="hidden sm:inline">Sair</span>
                                </button>
                            </div>
                        </div>
                    </header>
                )}

                <div className="p-8 overflow-y-auto w-full flex-1 h-full max-w-7xl mx-auto custom-scrollbar">
                    
                    {/* Contract selector */}
                    <div className="flex items-center justify-between bg-white px-8 py-5 rounded-[32px] border border-slate-100 shadow-sm mb-10 max-w-6xl group hover:border-emerald-100 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">
                                <FileText size={24} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contrato Selecionado</span>
                                <span className="text-sm font-black text-slate-800">
                                    Contrato Teste · Rua S · Estande #10 · 10,00 m²
                                </span>
                            </div>
                        </div>
                        <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold text-xs hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 active:scale-95">
                            Trocar contrato
                        </button>
                    </div>

                    {/* Usuarios Management */}
                    {(activeTab === 'Usuarios' || activeTab === 'Usuários') && (
                         <div className="max-w-5xl space-y-8 animate-in fade-in duration-300">
                             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                 <div>
                                     <h1 className="text-3xl font-black text-slate-900 tracking-tight">Controle de Usuários</h1>
                                     <p className="text-sm font-medium text-slate-500 mt-2 max-w-2xl leading-relaxed">
                                         Gerencie os usuários que possuem acesso à área do expositor. Os usuários podem ser alterados, mas nunca removidos.
                                     </p>
                                 </div>
                                 <div className="shrink-0">
                                     {isExhibitorAdmin ? (
                                         <button 
                                             onClick={() => {
                                                 setEditingPortalUser(null);
                                                 setUserFormData({
                                                     fullName: '',
                                                     email: '',
                                                     whatsapp: '',
                                                     active: 'SIM'
                                                 });
                                                 setShowUserForm(true);
                                             }}
                                             className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-6 py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 cursor-pointer"
                                         >
                                             <Users size={18} />
                                             Novo Usuário
                                         </button>
                                     ) : (
                                         <div className="bg-amber-50 border border-amber-200 text-amber-850 rounded-2xl px-4 py-2.5 text-xs font-bold flex items-center gap-2 shadow-sm">
                                             <AlertCircle size={16} className="text-amber-500" />
                                             Apenas administradores podem cadastrar usuários
                                         </div>
                                     )}
                                 </div>
                             </div>

                             {/* Warning Banner for Portal-created users */}
                             {!isExhibitorAdmin && (
                                 <div className="bg-slate-50 border border-slate-200 text-slate-600 p-5 rounded-3xl flex gap-4 items-start shadow-sm">
                                     <Info className="text-slate-500 shrink-0 mt-0.5" size={20} />
                                     <div className="space-y-1">
                                         <h4 className="font-extrabold text-slate-800 text-sm">Visualização Restrita</h4>
                                         <p className="text-xs font-medium leading-relaxed">Como um usuário cadastrado pelo portal, você tem acesso de apenas leitura nesta seção. Novos cadastros ou alterações só podem ser realizados pelo Administrador de Acesso cadastrado originalmente pela Organização do evento.</p>
                                     </div>
                                 </div>
                             )}

                             {/* User Form View */}
                             {showUserForm && (
                                 <motion.div 
                                     initial={{ opacity: 0, y: -10 }}
                                     animate={{ opacity: 1, y: 0 }}
                                     className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm p-8 space-y-6"
                                 >
                                     <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                                         <h3 className="font-black text-xl text-slate-900">
                                             {editingPortalUser ? `Editar Usuário: ${editingPortalUser.fullName || editingPortalUser.name || 'Administrador'}` : 'Cadastrar Novo Usuário'}
                                         </h3>
                                         <button 
                                             onClick={() => setShowUserForm(false)}
                                             className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                                         >
                                             <X size={20} />
                                         </button>
                                     </div>

                                     <form onSubmit={handleSavePortalUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                         <div className="space-y-2">
                                             <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Nome Completo</label>
                                             <input 
                                                 type="text" 
                                                 required
                                                 value={userFormData.fullName}
                                                 onChange={e => setUserFormData({...userFormData, fullName: e.target.value})}
                                                 className="w-full p-3.5 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:border-emerald-500 transition-all"
                                                 placeholder="Digite o nome completo"
                                             />
                                         </div>

                                         <div className="space-y-2">
                                             <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">E-mail de Acesso</label>
                                             <input 
                                                 type="email" 
                                                 required
                                                 value={userFormData.email}
                                                 onChange={e => setUserFormData({...userFormData, email: e.target.value})}
                                                 className="w-full p-3.5 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:border-emerald-500 transition-all"
                                                 placeholder="exemplo@email.com"
                                             />
                                         </div>

                                         <div className="space-y-2">
                                             <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">WhatsApp</label>
                                             <input 
                                                 type="text" 
                                                 required
                                                 value={userFormData.whatsapp}
                                                 onChange={e => setUserFormData({...userFormData, whatsapp: e.target.value})}
                                                 className="w-full p-3.5 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:border-emerald-500 transition-all"
                                                 placeholder="(00) 90000-0000"
                                             />
                                         </div>

                                         <div className="space-y-2">
                                             <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Status do Usuário</label>
                                             <div className="relative">
                                                 <select 
                                                     value={userFormData.active}
                                                     onChange={e => setUserFormData({...userFormData, active: e.target.value})}
                                                     className="w-full p-3.5 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:border-emerald-500 bg-white appearance-none cursor-pointer"
                                                 >
                                                     <option value="SIM">Ativo (Acesso Liberado)</option>
                                                     <option value="NÃO">Inativo (Acesso Bloqueado)</option>
                                                 </select>
                                                 <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                             </div>
                                         </div>

                                         <div className="md:col-span-2 pt-4 border-t border-slate-100 flex gap-3 justify-end">
                                             <button 
                                                 type="button"
                                                 onClick={() => setShowUserForm(false)}
                                                 className="px-6 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-2xl font-bold text-sm transition-all cursor-pointer"
                                             >
                                                 Cancelar
                                             </button>
                                             <button 
                                                 type="submit"
                                                 className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm transition-all cursor-pointer"
                                             >
                                                 {editingPortalUser ? 'Salvar Alterações' : 'Cadastrar Usuário'}
                                             </button>
                                         </div>
                                     </form>
                                 </motion.div>
                             )}

                             {/* Combined Users Table/Grid */}
                             <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
                                 <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-wrap gap-4">
                                     <h3 className="font-extrabold text-slate-800">Todos os Usuários Cadastrados</h3>
                                     <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider bg-slate-200/50 px-3 py-1 rounded-full">
                                         {accessUsers.length + portalUsers.length} Usuários
                                     </div>
                                 </div>
                                 
                                 <div className="overflow-x-auto">
                                     <table className="w-full text-left text-sm border-collapse">
                                         <thead>
                                             <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider bg-slate-50/30">
                                                 <th className="font-black py-4 px-6">Nome Completo</th>
                                                 <th className="font-black py-4 px-6">E-mail / Username</th>
                                                 <th className="font-black py-4 px-6">WhatsApp</th>
                                                 <th className="font-black py-4 px-6 text-center">Cadastro</th>
                                                 <th className="font-black py-4 px-6 text-center">Status</th>
                                                 <th className="font-black py-4 px-6 text-center">Ações</th>
                                             </tr>
                                         </thead>
                                         <tbody>
                                             {/* 1. Access Users (Created by organizer) */}
                                             {accessUsers.map((user, idx) => (
                                                 <tr key={`au-${user.id || idx}`} className="border-b border-slate-100 hover:bg-slate-50/40 transition-colors">
                                                     <td className="py-4 px-6 font-extrabold text-slate-950">
                                                         {user.name || 'Administrador Principal'}
                                                     </td>
                                                     <td className="py-4 px-6 text-slate-600 font-medium">
                                                         {user.username || user.email}
                                                     </td>
                                                     <td className="py-4 px-6 text-slate-500 font-medium">
                                                         {user.phone || user.whatsapp || '-'}
                                                     </td>
                                                     <td className="py-4 px-6 text-center">
                                                         <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-blue-100">
                                                             Admin / Organização
                                                         </span>
                                                     </td>
                                                     <td className="py-4 px-6 text-center">
                                                         <span className={cn(
                                                             "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                                                             user.active !== false ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                                                         )}>
                                                             {user.active !== false ? 'Ativo' : 'Inativo'}
                                                         </span>
                                                     </td>
                                                     <td className="py-4 px-6 text-center">
                                                         <div className="flex items-center justify-center gap-2">
                                                             {isExhibitorAdmin && (
                                                                 <button 
                                                                     onClick={() => handleEditUserClick(user, true)}
                                                                     className="px-3 py-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-all font-bold text-xs flex items-center gap-1 border border-slate-100 cursor-pointer"
                                                                     title="Editar Usuário"
                                                                 >
                                                                     Editar
                                                                 </button>
                                                             )}
                                                             <button 
                                                                 onClick={() => handleSendAccessEmailSimulated(user)}
                                                                 className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-emerald-700 font-bold text-xs flex items-center gap-1.5 transition-all border border-emerald-100/30 cursor-pointer"
                                                                 title="Enviar E-mail de Acesso"
                                                             >
                                                                 <Mail size={13} />
                                                                 Enviar
                                                             </button>
                                                         </div>
                                                     </td>
                                                 </tr>
                                             ))}

                                             {/* 2. Portal Users (Created in the portal) */}
                                             {portalUsers.map((user, idx) => (
                                                 <tr key={`pu-${user.id || idx}`} className="border-b border-slate-100 hover:bg-slate-50/40 transition-colors">
                                                     <td className="py-4 px-6 font-extrabold text-slate-950">
                                                         {user.fullName}
                                                     </td>
                                                     <td className="py-4 px-6 text-slate-600 font-medium">
                                                         {user.email}
                                                     </td>
                                                     <td className="py-4 px-6 text-slate-500 font-medium">
                                                         {user.whatsapp}
                                                     </td>
                                                     <td className="py-4 px-6 text-center">
                                                         <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-purple-100">
                                                             Portal / Expositor
                                                         </span>
                                                     </td>
                                                     <td className="py-4 px-6 text-center">
                                                         <span className={cn(
                                                             "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                                                             user.active === 'SIM' || user.active === true ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                                                         )}>
                                                             {user.active === 'SIM' || user.active === true ? 'Ativo' : 'Inativo'}
                                                         </span>
                                                     </td>
                                                     <td className="py-4 px-6 text-center">
                                                         <div className="flex items-center justify-center gap-2">
                                                             {isExhibitorAdmin && (
                                                                 <button 
                                                                     onClick={() => handleEditUserClick(user, false)}
                                                                     className="px-3 py-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-all font-bold text-xs flex items-center gap-1 border border-slate-100 cursor-pointer"
                                                                     title="Editar Usuário"
                                                                 >
                                                                     Editar
                                                                 </button>
                                                             )}
                                                             <button 
                                                                 onClick={() => handleSendAccessEmailSimulated(user)}
                                                                 className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-emerald-700 font-bold text-xs flex items-center gap-1.5 transition-all border border-emerald-100/30 cursor-pointer"
                                                                 title="Enviar E-mail de Acesso"
                                                             >
                                                                 <Mail size={13} />
                                                                 Enviar
                                                             </button>
                                                         </div>
                                                     </td>
                                                 </tr>
                                             ))}

                                             {accessUsers.length === 0 && portalUsers.length === 0 && (
                                                 <tr>
                                                     <td colSpan={6} className="py-12 text-center text-slate-400 font-bold">
                                                         Nenhum usuário cadastrado neste portal.
                                                     </td>
                                                 </tr>
                                             )}
                                         </tbody>
                                     </table>
                                 </div>
                             </div>
                         </div>
                    )}

                    {/* Suporte and others */}
                    {(activeTab === 'Suporte' || activeTab === 'Central de Atendimento') && (
                         <div className="max-w-5xl space-y-8 animate-in fade-in duration-300">
                            <h1 className="text-3xl font-bold text-slate-800">{getTabLabel('Suporte')}</h1>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-[#00D26A]/10 rounded-2xl flex items-center justify-center text-[#00D26A]">
                                            <Mail size={28} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-xl text-slate-900">E-mail de Suporte</h3>
                                            <p className="text-slate-500 text-sm">Retornamos em até 24h úteis</p>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl font-bold text-slate-700 text-center">
                                        contato@euvou.net.br
                                    </div>
                                    <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95">
                                        Enviar Mensagem
                                    </button>
                                </div>

                                <div className="bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                                            <Layers size={28} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-xl text-slate-900">Configuração do Portal</h3>
                                            <p className="text-slate-500 text-sm">Escolha o estilo de navegação</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            onClick={() => setMenuType('sidebar')}
                                            className={cn(
                                                "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                                                menuType === 'sidebar' ? "border-emerald-500 bg-emerald-50/30 text-emerald-600" : "border-slate-100 hover:border-slate-200 text-slate-500"
                                            )}
                                        >
                                            <PanelLeft size={24} />
                                            <span className="font-bold text-xs uppercase tracking-widest">Menu Lateral</span>
                                        </button>
                                        <button 
                                            onClick={() => setMenuType('floating')}
                                            className={cn(
                                                "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                                                menuType === 'floating' ? "border-emerald-500 bg-emerald-50/30 text-emerald-600" : "border-slate-100 hover:border-slate-200 text-slate-500"
                                            )}
                                        >
                                            <Layout size={24} />
                                            <span className="font-bold text-xs uppercase tracking-widest">Menu Superior</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                         </div>
                    )}

                    {activeTab === 'Notificações' && (
                        <div className="max-w-5xl space-y-8">
                            <h1 className="text-3xl font-bold text-slate-800 mb-8">{getTabLabel('Notificações')}</h1>
                            {activeNotifications && activeNotifications.length > 0 ? (
                                <div className="space-y-4">
                                    {activeNotifications.map((notif: any, i: number) => {
                                        const notifId = notif.id || notif.title?.pt || notif.title || `notif-${i}`;
                                        const title = typeof notif.title === 'object' ? (notif.title[portalLanguage] || notif.title.pt) : notif.title;
                                        const content = typeof notif.content === 'object' ? (notif.content[portalLanguage] || notif.content.pt) : notif.content;
                                        
                                        return (
                                            <div key={notifId} className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col sm:flex-row gap-6 items-start transition-all shadow-sm hover:border-emerald-200">
                                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                                    <Bell size={24} />
                                                </div>
                                                <div className="flex-1 space-y-3 w-full">
                                                    <div className="flex justify-between items-start gap-4">
                                                        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                                                        <span className="text-xs font-bold text-slate-400 shrink-0">{notif.date || 'Hoje'}</span>
                                                    </div>
                                                    {notif.type === 'html' ? (
                                                        <div className="text-sm text-slate-600 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
                                                    ) : (
                                                        <a href="#" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:underline">
                                                            <Download size={16} /> Baixar Anexo PDF
                                                        </a>
                                                    )}
                                                    
                                                    {/* Confirmar Leitura button */}
                                                    <div className="pt-2 flex justify-end">
                                                        <button 
                                                            onClick={() => markAsRead(notifId)}
                                                            className="flex items-center gap-1.5 bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
                                                        >
                                                            <Check size={14} /> Confirmar Leitura
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm text-center">
                                    <h3 className="font-bold text-slate-800 text-xl mb-2">Nenhuma notificação pendente</h3>
                                    <p className="text-slate-500">Você confirmou a leitura de todas as notificações.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'Projetos' && (
                        <div className="max-w-6xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                <div>
                                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Acompanhe seu projeto</h1>
                                    <p className="text-sm font-medium text-slate-500 mt-2 max-w-2xl leading-relaxed">
                                        Visualize a localização do seu estande, acompanhe a aprovação do projeto de montagem e gerencie os arquivos enviados.
                                    </p>
                                </div>
                                <div className="flex gap-3 shrink-0">
                                    <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95">
                                        <Download size={18} /> Exportar planta
                                    </button>
                                </div>
                            </div>

                            {/* Two Column Grid: Estande & Informações and Projeto de Montagem */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Estande & Informações */}
                                <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm flex flex-col justify-between group">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center">
                                                <Building2 size={20} />
                                            </div>
                                            <h3 className="font-black text-slate-800 tracking-tight">Estande & Informações</h3>
                                        </div>
                                        <div className="grid grid-cols-2 gap-6 pt-2">
                                            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Número do estande</span>
                                                <span className="text-2xl font-black text-slate-800 tracking-tight">#{exhibitor?.standNumber || '10'}</span>
                                            </div>
                                            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Área contratada</span>
                                                <span className="text-2xl font-black text-slate-800 tracking-tight">{exhibitor?.area || '32 m²'}</span>
                                            </div>
                                            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-50 col-span-2">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Localização</span>
                                                <span className="text-sm font-black text-slate-700 block mt-0.5">Pavilhão Vermelho · Setor A · Rua 300</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Projeto de Montagem */}
                                <div className="bg-white rounded-[32px] border border-slate-100 p-8 shadow-sm flex flex-col justify-between group">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
                                                <Layers size={20} />
                                            </div>
                                            <h3 className="font-black text-slate-800 tracking-tight">Projeto de montagem</h3>
                                        </div>
                                        
                                        {montadora ? (
                                            <div className="space-y-4">
                                                <div className="p-4 bg-blue-50/20 rounded-2xl border border-blue-50/50">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-wider">Montadora Indicada</span>
                                                        <span className="bg-emerald-50 text-emerald-600 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">Credenciada</span>
                                                    </div>
                                                    <h4 className="font-black text-slate-800 text-base">{montadora.name}</h4>
                                                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase">Responsável: {montadora.responsavel}</p>
                                                </div>
                                                <div className="flex justify-between items-center text-xs font-bold text-slate-400 pt-2">
                                                    <span>Prazo de Aprovação</span>
                                                    <span className="text-slate-700 font-extrabold">{montadora.prazo}</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="p-5 bg-amber-50/40 rounded-2xl border border-amber-100/50 flex flex-col items-center text-center space-y-3">
                                                    <span className="text-xs font-bold text-amber-600/90 leading-relaxed max-w-sm">
                                                        Você ainda não possui uma montadora credenciada para o seu estande. É obrigatório fazer a indicação para liberar os envios.
                                                    </span>
                                                    <button 
                                                        onClick={handleIndicateMontadora}
                                                        className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-extrabold transition-all shadow-sm active:scale-95"
                                                    >
                                                        Indicar Montadora
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Documentação técnica</span>
                                        <button 
                                            onClick={() => setIsVerDetalhesOpen(true)}
                                            className="text-xs font-black text-blue-500 hover:text-blue-700 transition-colors flex items-center gap-1"
                                        >
                                            Ver detalhes <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Planta Visualizer Card */}
                            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                                <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center">
                                            <Layers size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-slate-800 text-lg leading-tight">Visualizador da Planta</h3>
                                            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Pavilhão Vermelho · Setor A</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input 
                                                type="text" 
                                                placeholder="Localizar estande..."
                                                className="bg-slate-50 border border-slate-100 rounded-xl py-2 pl-9 pr-4 text-xs font-bold w-48 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                            />
                                        </div>
                                        <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-1">
                                            <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-all shadow-none hover:shadow-sm">
                                                <span className="text-lg font-bold">−</span>
                                            </button>
                                            <span className="px-2 text-[10px] font-black text-slate-500">100%</span>
                                            <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-all shadow-none hover:shadow-sm">
                                                <span className="text-lg font-bold">+</span>
                                            </button>
                                        </div>
                                        <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 border border-slate-100 rounded-xl transition-all">
                                            <LayoutGrid size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-8 space-y-6">
                                    <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 bg-emerald-500 rounded-sm"></div>
                                            <span>Seu estande</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 bg-slate-200 rounded-sm"></div>
                                            <span>Estandes vizinhos</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 bg-slate-100 rounded-sm"></div>
                                            <span>Corredor</span>
                                        </div>
                                    </div>

                                    {/* The Map Grid representation */}
                                    <div className="overflow-x-auto custom-scrollbar-hide -mx-8 sm:mx-0 px-8 sm:px-0">
                                        <div className="min-w-[800px] aspect-[21/9] bg-slate-50 rounded-[32px] border border-slate-100 p-10 flex flex-col gap-6 overflow-hidden relative group/map">
                                            {/* Grid background */}
                                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
                                        
                                        {/* Top Row */}
                                        <div className="flex justify-center gap-4 relative z-10">
                                            {[7, 8, 9, 11, 12, 13].map((num) => (
                                                <div key={num} className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">
                                                    #{num}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Hallway */}
                                        <div className="h-12 bg-slate-200/40 rounded-full flex items-center justify-center">
                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Corredor</span>
                                        </div>

                                        {/* Bottom Row */}
                                        <div className="flex justify-center gap-4 relative z-10">
                                            <div className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">#8</div>
                                            <div className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">#14</div>
                                            <div className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">#15</div>
                                            
                                            {/* ACTIVE STAND */}
                                            <div className="w-44 h-32 -mt-4 bg-emerald-500 rounded-[28px] shadow-2xl shadow-emerald-500/40 flex flex-col items-center justify-center text-white p-4 relative ring-8 ring-emerald-500/10">
                                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white text-emerald-600 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter shadow-sm border border-emerald-100">
                                                    Ativo
                                                </div>
                                                <span className="text-[10px] font-bold opacity-80 mb-1">Seu estande</span>
                                                <span className="text-2xl font-black tracking-tighter">#10</span>
                                                <div className="absolute -bottom-2 w-4 h-4 bg-emerald-500 rotate-45 rounded-sm"></div>
                                            </div>

                                            <div className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">#16</div>
                                            <div className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">#17</div>
                                            <div className="w-32 h-24 bg-white border-2 border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 font-bold text-xs">#18</div>
                                        </div>

                                            <div className="absolute top-6 right-6 w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-black text-xs">
                                                A
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {(activeTab === 'Downloads' || activeTab === 'Manuais') && (
                        <div className="max-w-5xl space-y-8">
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Documentos & Downloads</h1>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[
                                    { title: 'Manual do Expositor', size: '2.4 MB', date: '15/05/2025', icon: 'FileText' },
                                    { title: 'Regulamento Geral', size: '1.1 MB', date: '10/05/2025', icon: 'FileText' },
                                    { title: 'Manual de Montagem', size: '3.8 MB', date: '20/05/2025', icon: 'Wrench' },
                                    { title: 'Formulários de Serviços', size: '0.8 MB', date: '22/05/2025', icon: 'Clipboard' },
                                ].map((doc, idx) => (
                                    <div key={idx} className="bg-white rounded-[32px] border border-slate-100 p-6 flex items-center justify-between group hover:border-emerald-200 transition-all shadow-sm">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                                                {doc.icon === 'FileText' && <FileText size={24} />}
                                                {doc.icon === 'Wrench' && <Wrench size={24} />}
                                                {doc.icon === 'Clipboard' && <Clipboard size={24} />}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-800 text-sm md:text-base">{doc.title}</h3>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                                    {doc.size} · {doc.date}
                                                </p>
                                            </div>
                                        </div>
                                        <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-emerald-500 hover:text-white transition-all">
                                            <Download size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {['Pedidos', 'Convites', 'Coletor de Contatos'].includes(activeTab) && (
                        <div className="max-w-5xl">
                            <h1 className="text-3xl font-bold text-slate-800 mb-8">{getTabLabel(activeTab)}</h1>
                            <div className="bg-white rounded-[32px] border border-slate-200 p-12 text-center text-slate-500 shadow-sm">
                                <h3 className="font-bold text-slate-800 text-xl mb-2">Em Desenvolvimento</h3>
                                <p>Esta aba estará disponível em breve no novo layout.</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Tarefas' && (() => {
                        const allTasks = event?.tasks || [];
                        
                        // 1. Language filter
                        const filteredByLang = allTasks.filter((task: any) => {
                            if (!task.language || String(task.language).toLowerCase() === 'todos') return true;
                            return String(task.language).toLowerCase() === String(portalLanguage || '').toLowerCase();
                        });

                        // 2. Local filter if applicable
                        const exhibitorLocals = (exhibitor?.contracts || []).map((c: any) => c.location || '').filter(Boolean);
                        const exhibitorAssemblies = (exhibitor?.contracts || []).map((c: any) => c.assemblyType || '').filter(Boolean);
                        
                        const filteredByLocalAndAssembly = filteredByLang.filter((task: any) => {
                            if (task.local && task.local !== 'todos') {
                                const hasLocalMatch = exhibitorLocals.some((loc: string) => String(loc).toLowerCase().includes(String(task.local || '').toLowerCase()));
                                if (!hasLocalMatch && exhibitorLocals.length > 0) return false;
                            }
                            if (task.tipoMontagem && task.tipoMontagem !== 'todos') {
                                const hasAssemblyMatch = exhibitorAssemblies.some((asm: string) => String(asm).toLowerCase().includes(String(task.tipoMontagem || '').toLowerCase()));
                                if (!hasAssemblyMatch && exhibitorAssemblies.length > 0) return false;
                            }
                            return true;
                        });

                        // 3. Status filter
                        const displayTasks = filteredByLocalAndAssembly.filter((task: any) => {
                            const completed = isTaskCompleted(task);
                            if (taskFilter === 'pending') return !completed;
                            if (taskFilter === 'completed') return completed;
                            return true;
                        });

                        const totalTasksCount = filteredByLocalAndAssembly.length;
                        const completedTasksCount = filteredByLocalAndAssembly.filter(isTaskCompleted).length;
                        const completionPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

                        return (
                            <div className="max-w-5xl space-y-8 animate-in fade-in duration-300">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h1 className="text-3xl font-bold text-slate-800">{getTabLabel('Tarefas')}</h1>
                                        <p className="text-sm text-slate-500 mt-1">
                                            {portalLanguage === 'pt' && "Acompanhe e realize as tarefas e pendências do seu estande."}
                                            {portalLanguage === 'en' && "Track and complete your stand's tasks and pending items."}
                                            {portalLanguage === 'es' && "Siga y complete las tareas y pendientes de su stand."}
                                        </p>
                                    </div>
                                </div>

                                {/* Gamification dashboard header card */}
                                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-[32px] p-8 shadow-xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />
                                    
                                    {/* Radial progress ring */}
                                    <div className="relative shrink-0 w-32 h-32 flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="64" cy="64" r="54" className="stroke-slate-700 fill-none" strokeWidth="8" />
                                            <circle cx="64" cy="64" r="54" className="stroke-emerald-400 fill-none transition-all duration-1000 ease-out" strokeWidth="8" strokeDasharray={339.29} strokeDashoffset={339.29 - (339.29 * completionPercentage) / 100} strokeLinecap="round" />
                                        </svg>
                                        <span className="absolute text-2xl font-black text-white tracking-tighter">{completionPercentage}%</span>
                                    </div>

                                    <div className="flex-1 text-center md:text-left space-y-3 z-10">
                                        <h2 className="text-2xl font-extrabold tracking-tight">
                                            {completionPercentage === 100 ? (
                                                portalLanguage === 'pt' ? "Parabéns! Tudo concluído! 🎉" :
                                                portalLanguage === 'en' ? "Congratulations! Everything done! 🎉" : "¡Felicitaciones! ¡Todo completado! 🎉"
                                            ) : (
                                                portalLanguage === 'pt' ? "Progresso das Tarefas" :
                                                portalLanguage === 'en' ? "Tasks Progress" : "Progreso de Tareas"
                                            )}
                                        </h2>
                                        <p className="text-slate-300 text-sm max-w-lg">
                                            {completionPercentage === 100 ? (
                                                portalLanguage === 'pt' ? "Você concluiu todas as tarefas e seu estande está pronto e homologado para o evento." :
                                                portalLanguage === 'en' ? "You have completed all tasks and your stand is fully approved for the event." : "Ha completado todas las tareas y su stand está aprobado para el evento."
                                            ) : (
                                                portalLanguage === 'pt' ? "Complete as tarefas pendentes para obter 100% de conformidade e liberar a montagem." :
                                                portalLanguage === 'en' ? "Complete pending tasks to achieve 100% compliance and release assembly." : "Complete las tareas pendientes para lograr el 100% de conformidad."
                                            )}
                                        </p>
                                        <div className="flex flex-wrap gap-4 pt-1 justify-center md:justify-start text-xs font-bold text-slate-300">
                                            <span className="bg-slate-800 px-4 py-1.5 rounded-full border border-slate-700/50">
                                                {portalLanguage === 'pt' && `${completedTasksCount} de ${totalTasksCount} Concluídas`}
                                                {portalLanguage === 'en' && `${completedTasksCount} of ${totalTasksCount} Completed`}
                                                {portalLanguage === 'es' && `${completedTasksCount} de ${totalTasksCount} Completadas`}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Task list filters */}
                                <div className="flex justify-between items-center flex-wrap gap-4">
                                    <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
                                        {(['all', 'pending', 'completed'] as const).map((filter) => (
                                            <button
                                                key={filter}
                                                onClick={() => setTaskFilter(filter)}
                                                className={cn(
                                                    "px-5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer",
                                                    taskFilter === filter 
                                                        ? "bg-white text-slate-900 shadow-sm" 
                                                        : "text-slate-500 hover:text-slate-800"
                                                )}
                                            >
                                                {filter === 'all' && (portalLanguage === 'pt' ? 'Todas' : portalLanguage === 'en' ? 'All' : 'Todas')}
                                                {filter === 'pending' && (portalLanguage === 'pt' ? 'Pendentes' : portalLanguage === 'en' ? 'Pending' : 'Pendientes')}
                                                {filter === 'completed' && (portalLanguage === 'pt' ? 'Concluídas' : portalLanguage === 'en' ? 'Completed' : 'Completadas')}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Tasks rendering */}
                                {displayTasks.length > 0 ? (
                                    <div className="space-y-4">
                                        {displayTasks.map((task: any) => {
                                            const completed = isTaskCompleted(task);
                                            const taskTitleObj = task.title || task.name;
                                            const title = typeof taskTitleObj === 'object' 
                                                ? (taskTitleObj[portalLanguage] || taskTitleObj.pt || taskTitleObj.en || taskTitleObj.es || 'Sem título') 
                                                : (taskTitleObj || 'Sem título');
                                            
                                            return (
                                                <div 
                                                    key={task.id} 
                                                    className={cn(
                                                        "bg-white rounded-3xl border p-6 flex items-start gap-4 transition-all shadow-sm",
                                                        completed ? "border-emerald-100 bg-emerald-50/5 opacity-80" : "border-slate-100 hover:border-slate-200"
                                                    )}
                                                >
                                                    <button
                                                        onClick={() => {
                                                            if (task.formId) {
                                                                alert(
                                                                    portalLanguage === 'pt' ? `Esta tarefa é vinculada ao formulário "${task.formName || 'Formulário'}" e se completa automaticamente ao preenchê-lo.` :
                                                                    portalLanguage === 'en' ? `This task is linked to the form "${task.formName || 'Form'}" and completes automatically upon filling it out.` :
                                                                    `Esta tarea está vinculada al formulario "${task.formName || 'Formulario'}" y se completa automáticamente al completarlo.`
                                                                );
                                                            } else {
                                                                toggleTaskCompleted(task.id);
                                                            }
                                                        }}
                                                        className={cn(
                                                            "w-8 h-8 rounded-xl flex items-center justify-center border-2 transition-all shrink-0 mt-0.5",
                                                            completed 
                                                                ? "bg-emerald-500 border-emerald-500 text-white" 
                                                                : "border-slate-200 hover:border-slate-400 text-transparent"
                                                        )}
                                                    >
                                                        <Check size={18} strokeWidth={3} />
                                                    </button>

                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                                            <h3 className={cn("text-[17px] font-bold leading-tight", completed ? "text-slate-400 line-through" : "text-slate-900")}>
                                                                {title}
                                                            </h3>
                                                            <span className={cn(
                                                                "text-[10px] uppercase font-black px-3 py-1 rounded-full tracking-wider shrink-0",
                                                                completed ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"
                                                            )}>
                                                                {completed 
                                                                    ? (portalLanguage === 'pt' ? 'Concluída' : portalLanguage === 'en' ? 'Completed' : 'Completada')
                                                                    : (portalLanguage === 'pt' ? 'Pendente' : portalLanguage === 'en' ? 'Pending' : 'Pendiente')
                                                                }
                                                            </span>
                                                        </div>

                                                        <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold text-slate-500">
                                                            {task.formId && (
                                                                <span className="bg-blue-50 text-blue-600 border border-blue-100 px-2.5 py-1 rounded-lg flex items-center gap-1">
                                                                    <FileText size={12} />
                                                                    {portalLanguage === 'pt' ? `Formulário Obrigatório: ${task.formName || 'Formulário'}` :
                                                                     portalLanguage === 'en' ? `Required Form: ${task.formName || 'Form'}` : `Formulario Requerido: ${task.formName || 'Formulario'}`}
                                                                </span>
                                                            )}
                                                            {task.local && task.local !== 'todos' && (
                                                                <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                                                                    Local: {task.local}
                                                                </span>
                                                            )}
                                                            {task.tipoMontagem && task.tipoMontagem !== 'todos' && (
                                                                <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                                                                    Montagem: {task.tipoMontagem}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {task.formId && !completed && (
                                                            <div className="pt-2">
                                                                <button
                                                                    onClick={() => {
                                                                        const targetForm = forms.find((f: any) => f.id === task.formId);
                                                                        if (targetForm) {
                                                                            handleOpenForm(targetForm);
                                                                        } else {
                                                                            setActiveTab('Home');
                                                                        }
                                                                    }}
                                                                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
                                                                >
                                                                    <ExternalLink size={12} />
                                                                    {portalLanguage === 'pt' ? "Ir para o Formulário" :
                                                                     portalLanguage === 'en' ? "Go to Form" : "Ir al Formulario"}
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm text-center">
                                        <CheckSquare className="text-slate-300 mx-auto mb-4" size={48} />
                                        <h3 className="font-bold text-slate-800 text-xl mb-2">
                                            {portalLanguage === 'pt' && "Nenhuma tarefa encontrada"}
                                            {portalLanguage === 'en' && "No tasks found"}
                                            {portalLanguage === 'es' && "Ninguna tarefa encontrada"}
                                        </h3>
                                        <p className="text-slate-500 text-sm">
                                            {portalLanguage === 'pt' && "Não há pendências correspondentes ao filtro ativo."}
                                            {portalLanguage === 'en' && "No pending items matching the active filter."}
                                            {portalLanguage === 'es' && "No hay pendientes que coincidan con el filtro activo."}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })()}

                    {activeTab === 'Serviços Oficiais' && (() => {
                        const eventServices = event?.servicos || [];
                        const allProviders = JSON.parse(localStorage.getItem('workspaceProviders') || '[]');
                        const officialProviders = allProviders.filter((p: any) => p.oficialEmEventos && p.oficialEmEventos.includes(event?.id));

                        const unifiedServices = [
                            ...eventServices.map((s: any) => ({
                                id: s.id,
                                name: s.name,
                                description: s.description,
                                email: s.email,
                                phone: s.phone,
                                contact: s.contact,
                                logo: s.logo,
                                source: 'event'
                            })),
                            ...officialProviders.map((p: any) => ({
                                id: p.id,
                                name: p.nomeFantasia || p.razaoSocial,
                                description: p.atividades || 'Prestador de serviços oficial homologado.',
                                email: p.email || p.contatoEmail,
                                phone: p.celular || p.contatoCelular || p.telefone,
                                contact: p.nomeContato || p.responsavelLegal || 'Organização',
                                logo: p.logo,
                                source: 'workspace'
                            }))
                        ];

                        return (
                            <div className="max-w-5xl space-y-8 animate-in fade-in duration-300">
                                <div>
                                    <h1 className="text-3xl font-bold text-slate-800">{getTabLabel('Serviços Oficiais')}</h1>
                                    <p className="text-sm text-slate-500 mt-1">
                                        {portalLanguage === 'pt' && "Consulte e entre em contato direto com as empresas homologadas oficiais do evento."}
                                        {portalLanguage === 'en' && "Consult and contact directly the official approved suppliers for this event."}
                                        {portalLanguage === 'es' && "Consulte y contacte directamente a los proveedores oficiales homologados del evento."}
                                    </p>
                                </div>

                                {unifiedServices.length > 0 ? (
                                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {unifiedServices.map((servico: any, idx: number) => {
                                            const cleanPhone = (servico.phone || '').replace(/\D/g, '');
                                            const formattedWhatsAppLink = cleanPhone ? `https://wa.me/${cleanPhone}` : '';
                                            const formattedEmailLink = servico.email ? `mailto:${servico.email}?subject=Contato - Evento ${event?.name || 'Manual do Expositor'}` : '';

                                            return (
                                                <div key={`${servico.source}-${servico.id || idx}`} className="bg-white rounded-[32px] border border-slate-100 p-6 shadow-sm hover:shadow-lg hover:border-emerald-100 transition-all flex flex-col justify-between group">
                                                    <div>
                                                        <div className="w-full aspect-video rounded-2xl overflow-hidden border border-slate-100 mb-6 bg-slate-50 flex items-center justify-center relative">
                                                            {servico.logo ? (
                                                                <img src={servico.logo} alt={servico.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                            ) : (
                                                                <div className="text-slate-300 font-extrabold text-3xl select-none">
                                                                    {servico.name.charAt(0).toUpperCase()}
                                                                </div>
                                                            )}
                                                            {servico.source === 'event' && (
                                                                <span className="absolute top-3 right-3 bg-slate-900 text-white text-[9px] uppercase font-black px-2 py-0.5 rounded-md tracking-wider">
                                                                    Oficial
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="space-y-3">
                                                            <h3 className="font-extrabold text-slate-900 text-lg leading-tight">{servico.name}</h3>
                                                            {servico.contact && (
                                                                <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                                                                    <Users size={12} />
                                                                    {portalLanguage === 'pt' ? `Contato: ${servico.contact}` :
                                                                     portalLanguage === 'en' ? `Contact: ${servico.contact}` : `Contacto: ${servico.contact}`}
                                                                </p>
                                                            )}
                                                            <p className="text-sm text-slate-500 line-clamp-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                                {servico.description}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2 pt-6 mt-auto border-t border-slate-50">
                                                        {formattedWhatsAppLink ? (
                                                            <a 
                                                                href={formattedWhatsAppLink} 
                                                                target="_blank" 
                                                                rel="noreferrer" 
                                                                className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-3.5 rounded-2xl font-bold transition-all text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                                                            >
                                                                WhatsApp
                                                            </a>
                                                        ) : (
                                                            <span className="flex-1 bg-slate-50 text-slate-400 py-3.5 rounded-2xl font-bold text-center text-xs border border-slate-100">Sem Celular</span>
                                                        )}

                                                        {formattedEmailLink ? (
                                                            <a 
                                                                href={formattedEmailLink} 
                                                                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-2xl font-bold transition-all text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                                                            >
                                                                E-mail
                                                            </a>
                                                        ) : (
                                                            <span className="flex-1 bg-slate-50 text-slate-400 py-3.5 rounded-2xl font-bold text-center text-xs border border-slate-100">Sem E-mail</span>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm text-center">
                                        <Wrench className="text-slate-300 mx-auto mb-4" size={48} />
                                        <h3 className="font-bold text-slate-800 text-xl mb-2">Nenhum prestador oficial</h3>
                                        <p className="text-slate-500 text-sm">Não há serviços oficiais homologados para este evento.</p>
                                    </div>
                                )}
                            </div>
                        );
                    })()}

                    {activeTab === 'Onboarding' && (
                        <div className="max-w-5xl space-y-8">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <h1 className="text-3xl font-bold text-slate-800">{getTabLabel('Onboarding')}</h1>
                                {event?.tutorial?.isActive !== false && (
                                    <button
                                        onClick={() => {
                                            setShowTutorial(true);
                                            setCurrentTutorialStepIndex(-1);
                                        }}
                                        className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 animate-pulse shrink-0"
                                    >
                                        <Info size={18} />
                                        Rever Tutorial do Expositor
                                    </button>
                                )}
                            </div>
                            {event?.onboarding && event.onboarding.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-6">
                                    {event.onboarding.map((item: any, idx: number) => {
                                        const title = typeof item.title === 'object' ? (item.title[portalLanguage] || item.title.pt || 'Sem título') : (item.title || 'Sem título');
                                        const url = typeof item.url === 'object' ? (item.url[portalLanguage] || item.url.pt || '') : (item.url || '');
                                        const details = typeof item.details === 'object' ? (item.details[portalLanguage] || item.details.pt || '') : (item.details || '');
                                        
                                        const processedUrl = item.type === 'video' ? getYoutubeEmbedUrl(url) : url;

                                        return (
                                            <div key={idx} className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm flex flex-col justify-between">
                                                <div>
                                                    <h3 className="font-bold text-slate-800 text-xl mb-2">{title}</h3>
                                                    {details && (
                                                        <p className="text-sm text-slate-500 mb-6 whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
                                                            {details}
                                                        </p>
                                                    )}
                                                </div>
                                                {item.type === 'video' ? (
                                                    <div className="aspect-video bg-slate-100 rounded-xl overflow-hidden relative mt-auto">
                                                        {processedUrl ? (
                                                            <iframe 
                                                                src={processedUrl} 
                                                                className="absolute inset-0 w-full h-full" 
                                                                allowFullScreen
                                                                title={title}
                                                                referrerPolicy="no-referrer"
                                                            />
                                                        ) : (
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <span className="text-slate-400 font-bold">Vídeo não configurado</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="mt-auto pt-4">
                                                        {processedUrl ? (
                                                            <a href={processedUrl} target="_blank" rel="noopener noreferrer" className="bg-emerald-50 text-emerald-700 font-bold py-3.5 px-6 rounded-xl hover:bg-emerald-100 transition-colors inline-flex items-center gap-2 text-sm">
                                                                <Download size={18} /> Baixar Arquivo (PDF)
                                                            </a>
                                                        ) : (
                                                            <span className="text-slate-400 font-bold">Arquivo não configurado</span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm text-center">
                                    <h3 className="font-bold text-slate-800 text-xl mb-2">Nenhum material de onboarding</h3>
                                    <p className="text-slate-500">Os materiais de integração ainda não foram configurados para o seu perfil.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'Home' && (
                        !selectedForm ? (
                            <div className="max-w-6xl">
                                <div className="flex items-center justify-between mb-10 gap-4 flex-wrap">
                                    <div className="flex items-center gap-4">
                                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard</h1>
                                        {event?.comunicados?.length > 0 && (
                                            <button 
                                                onClick={() => setActiveTab('Notificações')}
                                                className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full border border-emerald-100 hover:bg-emerald-100 transition-colors shadow-sm"
                                            >
                                                <Bell size={16} className="animate-pulse" />
                                                <span className="font-bold text-xs uppercase tracking-wider">
                                                    {portalLanguage === 'pt' ? `${event.comunicados.length} Novos Comunicados` :
                                                     portalLanguage === 'en' ? `${event.comunicados.length} New Notices` :
                                                     `${event.comunicados.length} Nuevos Avisos`}
                                                </span>
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex gap-1 bg-white border border-slate-100 p-1 rounded-xl shadow-sm">
                                            <button 
                                                onClick={() => setViewMode('list')}
                                                className={cn(
                                                    "p-2 rounded-lg transition-all",
                                                    viewMode === 'list' ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                                                )}
                                            >
                                                <List size={20} />
                                            </button>
                                            <button 
                                                onClick={() => setViewMode('kanban')}
                                                className={cn(
                                                    "p-2 rounded-lg transition-all",
                                                    viewMode === 'kanban' ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                                                )}
                                            >
                                                <LayoutGrid size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {viewMode === 'kanban' ? (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                                            {/* Column TODO */}
                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between px-2">
                                                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Fazer</h3>
                                                    <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-md">{todoForms.length}</span>
                                                </div>
                                                <div className="space-y-4">
                                                    {todoForms.map((form: any, idx: number) => (
                                                        <div key={`${form.id}-${idx}`} onClick={() => handleOpenForm(form)} className="bg-white border border-slate-100 rounded-[28px] p-8 shadow-sm cursor-pointer hover:shadow-xl hover:border-emerald-200 hover:-translate-y-1 transition-all group flex flex-col min-h-[180px] relative overflow-hidden">
                                                            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-red-500/10 transition-colors" />
                                                            <h3 className="font-black text-slate-800 text-lg leading-tight mb-auto group-hover:text-emerald-600 transition-colors">{form.rawTitle}</h3>
                                                            <div className="mt-8 flex items-center justify-between">
                                                                <div className="flex flex-col">
                                                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Prazo</span>
                                                                    <span className="text-red-500 font-black text-xs">{form.deadline}</span>
                                                                </div>
                                                                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                                                    <ArrowRight size={18} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {todoForms.length === 0 && (
                                                        <div className="bg-slate-50/50 p-10 rounded-[28px] border border-dashed border-slate-200 text-slate-400 text-center font-bold text-sm">
                                                            Nenhum formulário pendente
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Column DOING */}
                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between px-2">
                                                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Fazendo</h3>
                                                    <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-md">{doingForms.length}</span>
                                                </div>
                                                <div className="space-y-4">
                                                    {doingForms.map((form: any, idx: number) => (
                                                        <div key={`${form.id}-${idx}`} onClick={() => handleOpenForm(form)} className="bg-white border border-slate-100 rounded-[28px] p-8 shadow-sm cursor-pointer hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 transition-all group flex flex-col min-h-[180px] relative overflow-hidden">
                                                            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-blue-500/10 transition-colors" />
                                                            <h3 className="font-black text-slate-800 text-lg leading-tight mb-auto group-hover:text-blue-600 transition-colors">{form.rawTitle}</h3>
                                                            <div className="mt-8 flex items-center justify-between">
                                                                <div className="flex flex-col">
                                                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Prazo</span>
                                                                    <span className="text-blue-500 font-black text-xs">{form.deadline}</span>
                                                                </div>
                                                                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-blue-500 group-hover:text-white transition-all">
                                                                    <ArrowRight size={18} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {doingForms.length === 0 && (
                                                        <div className="bg-slate-50/50 p-10 rounded-[28px] border border-dashed border-slate-200 text-slate-400 text-center font-bold text-sm">
                                                            Nenhum em andamento
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Column DONE */}
                                            <div className="space-y-6">
                                                <div className="flex items-center justify-between px-2">
                                                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Feito</h3>
                                                    <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-md">{doneForms.length}</span>
                                                </div>
                                                <div className="space-y-4">
                                                    {doneForms.map((form: any, idx: number) => (
                                                        <div key={`${form.id}-${idx}`} onClick={() => handleOpenForm(form)} className="bg-white border border-slate-100 rounded-[28px] p-8 shadow-sm cursor-pointer hover:shadow-xl hover:border-emerald-200 hover:-translate-y-1 transition-all group flex flex-col min-h-[180px] relative overflow-hidden">
                                                            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-emerald-500/10 transition-colors" />
                                                            <h3 className="font-black text-slate-800 text-lg leading-tight mb-auto group-hover:text-emerald-600 transition-colors">{form.rawTitle}</h3>
                                                            <div className="mt-8 flex items-center justify-between">
                                                                <div className="flex flex-col">
                                                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Status</span>
                                                                    <span className={cn(
                                                                        "font-black text-xs",
                                                                        form.status === 'Pagamento Pendente' ? 'text-orange-500' : 'text-emerald-500'
                                                                    )}>{form.status}</span>
                                                                </div>
                                                                <div className={cn(
                                                                    "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                                                                    form.status === 'Pagamento Pendente' ? 'bg-orange-50 text-orange-400' : 'bg-emerald-50 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white'
                                                                )}>
                                                                    <Check size={18} />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {doneForms.length === 0 && (
                                                        <div className="bg-slate-50/50 p-10 rounded-[28px] border border-dashed border-slate-200 text-slate-400 text-center font-bold text-sm">
                                                            Nenhum concluído
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-8 animate-in fade-in duration-500">
                                        <div className="flex items-center justify-between flex-wrap gap-4">
                                            <div className="flex gap-1 bg-white border border-slate-100 p-1 rounded-2xl shadow-sm overflow-x-auto max-w-full custom-scrollbar-hide">
                                                {['Todos', 'Obrigatórios', 'Preenchidos', 'Não Preenchidos'].map((tab: any) => {
                                                    const tabLabel = 
                                                        tab === 'Todos' ? (portalLanguage === 'pt' ? 'Todos' : portalLanguage === 'en' ? 'All' : 'Todos') :
                                                        tab === 'Obrigatórios' ? (portalLanguage === 'pt' ? 'Obrigatórios' : portalLanguage === 'en' ? 'Required' : 'Obligatorios') :
                                                        tab === 'Preenchidos' ? (portalLanguage === 'pt' ? 'Preenchidos' : portalLanguage === 'en' ? 'Completed' : 'Completados') :
                                                        (portalLanguage === 'pt' ? 'Não Preenchidos' : portalLanguage === 'en' ? 'Not Completed' : 'No Completados');
                                                    return (
                                                        <button 
                                                            key={tab}
                                                            onClick={() => setListFilter(tab)}
                                                            className={cn(
                                                                "px-6 py-2.5 rounded-xl font-bold text-xs transition-all",
                                                                listFilter === tab ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                                                            )}
                                                        >
                                                            {tabLabel}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <div className="relative group">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={16} />
                                                <input 
                                                    type="text" 
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    placeholder={
                                                        portalLanguage === 'pt' ? 'Pesquisar formulário...' :
                                                        portalLanguage === 'en' ? 'Search form...' : 'Buscar formulario...'
                                                    } 
                                                    className="pl-10 pr-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-xs font-bold w-64 outline-none focus:ring-2 focus:ring-emerald-500/10 transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden">
                                            {filteredForms.map((form: any, i: number) => (
                                                <div 
                                                    key={`${form.id}-${i}`} 
                                                    onClick={() => handleOpenForm(form)}
                                                    className={cn(
                                                        "p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors group",
                                                        i !== filteredForms.length - 1 && "border-b border-slate-100"
                                                    )}
                                                >
                                                    <div>
                                                        <h3 className="font-bold text-slate-800 text-[18px] tracking-tight">{form.title}</h3>
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <span className={cn(
                                                                "text-[14px] font-bold",
                                                                form.column === 'todo' ? 'text-red-600' : form.status === 'Pagamento Pendente' ? 'text-[#f0ad4e]' : 'text-[#00D26A]'
                                                            )}>
                                                                {form.deadline}
                                                            </span>
                                                            <span className="text-slate-300">.</span>
                                                            <span className={cn(
                                                                "text-[14px] font-bold",
                                                                form.column === 'done' ? 'text-slate-500' : form.isRequired ? 'text-red-600' : 'text-slate-500'
                                                            )}>
                                                                {form.column === 'done' 
                                                                    ? (form.status === 'Pagamento Pendente' 
                                                                        ? (portalLanguage === 'pt' ? 'Pagamento Pendente' : portalLanguage === 'en' ? 'Pending Payment' : 'Pago Pendiente') 
                                                                        : (portalLanguage === 'pt' ? 'Solicitado' : portalLanguage === 'en' ? 'Requested' : 'Solicitado')) 
                                                                    : form.isRequired 
                                                                        ? (portalLanguage === 'pt' ? 'Solicitação Obrigatória' : portalLanguage === 'en' ? 'Required Request' : 'Solicitud Obligatoria') 
                                                                        : (portalLanguage === 'pt' ? 'Não solicitado' : portalLanguage === 'en' ? 'Not Requested' : 'No Solicitado')}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight className="text-slate-300 group-hover:text-slate-600 transition-colors" size={24} />
                                                </div>
                                            ))}
                                            {filteredForms.length === 0 && (
                                                <div className="p-8 text-center text-slate-500 font-bold">
                                                    {portalLanguage === 'pt' ? 'Nenhum formulário encontrado.' : portalLanguage === 'en' ? 'No forms found.' : 'Ningún formulario encontrado.'}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="max-w-5xl space-y-8 animate-in fade-in duration-300">
                                <button 
                                    onClick={() => setSelectedForm(null)}
                                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold transition-colors"
                                >
                                    <ArrowLeft size={20} />
                                    Voltar
                                </button>
                                <h1 className="text-4xl font-bold text-slate-800 tracking-tight">{selectedForm.title}</h1>

                                {(() => {
                                    const explanationText = typeof selectedForm.explanationText === 'string' 
                                      ? selectedForm.explanationText 
                                      : (selectedForm.explanationText?.pt || selectedForm.explanationText?.en || selectedForm.explanationText?.es || '');
                                    if (!explanationText) return null;
                                    return (
                                        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-6 rounded-2xl flex gap-4 items-start shadow-sm my-4">
                                            <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={24} />
                                            <div className="space-y-1">
                                                <h4 className="font-bold text-amber-900 text-sm">Instruções de Preenchimento</h4>
                                                <p className="text-sm font-medium whitespace-pre-wrap leading-relaxed">{explanationText}</p>
                                            </div>
                                        </div>
                                    );
                                })()}

                                {(selectedForm.type === 'credenciamento-montadora' || selectedForm.type === 'prestador-servico') && (
                                    <>
                                        {/* STEP 1: Select Type */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {(selectedForm.serviceTypes && selectedForm.serviceTypes.length > 0 ? selectedForm.serviceTypes : ['Serviço Oficial', 'Serviço Terceirizado', 'Infra-estrutura Própria']).map((type: string) => {
                                                const details = getProviderTypeProps(type);
                                                return (
                                                    <div 
                                                        key={type} 
                                                        onClick={() => setSelectedProviderType(type)}
                                                        className={cn(
                                                            "p-8 border rounded-xl text-center cursor-pointer transition-all",
                                                            selectedProviderType === type 
                                                                ? "border-slate-800 bg-slate-800 text-white shadow-md transform scale-[1.02]" 
                                                                : "border-slate-200 hover:border-slate-300 bg-white shadow-sm"
                                                        )}>
                                                        <h3 className="font-bold text-2xl mb-4">{details.title}</h3>
                                                        <p className={cn("text-sm font-medium leading-relaxed", selectedProviderType === type ? "text-slate-200" : "text-slate-500")}>
                                                            {details.desc}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* STEP 2: Selected Official Form Details */}
                                        {selectedProviderType && (
                                            <div className="animate-in fade-in slide-in-from-top-4 duration-500 space-y-8">
                                                {String(selectedProviderType || '').toLowerCase().includes('oficial') && (
                                                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
                                                        <div className="flex-1">
                                                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Selecione o prestador oficial</label>
                                                            <select 
                                                                value={selectedOfficialAssembler?.cnpj || ''}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const assemblersList = selectedForm.officialAssemblers || (selectedForm.officialAssembler && selectedForm.officialAssembler.cnpj ? [selectedForm.officialAssembler] : []);
                                                                    const found = assemblersList.find((a: any) => a.cnpj === val);
                                                                    setSelectedOfficialAssembler(found || null);
                                                                }}
                                                                className="font-bold text-slate-800 text-lg w-full bg-transparent outline-none appearance-none cursor-pointer"
                                                            >
                                                                {(() => {
                                                                    const assemblersList = selectedForm.officialAssemblers || (selectedForm.officialAssembler && selectedForm.officialAssembler.cnpj ? [selectedForm.officialAssembler] : []);
                                                                    if (assemblersList.length === 0) {
                                                                        return <option value="tech-house">Tech House Tecnologia em Eventos</option>;
                                                                    }
                                                                    return assemblersList.map((assembler: any) => (
                                                                        <option key={assembler.cnpj} value={assembler.cnpj}>
                                                                            {assembler.nomeFantasia || assembler.razaoSocial} ({assembler.cnpj})
                                                                        </option>
                                                                    ));
                                                                })()}
                                                                <option value="other">Outro Prestador</option>
                                                            </select>
                                                        </div>
                                                        <ChevronDown className="text-slate-400 pointer-events-none shrink-0" />
                                                    </div>
                                                )}

                                                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                                    <div className="bg-[#444444] text-white p-5">
                                                        <h2 className="text-xl font-bold">Informações de contato com o prestador</h2>
                                                    </div>
                                                    <div className="p-8 space-y-8">
                                                        <div className="bg-[#f4f6fa] rounded-xl p-6 border border-slate-100">
                                                            <h4 className="font-bold text-slate-800 mb-2">Atenção</h4>
                                                            <p className="text-slate-500 text-sm leading-relaxed">
                                                                Informe abaixo os dados da pessoa (do prestador de serviços) que atende a sua empresa expositora.
                                                                O login e senha para acesso à área do prestador será enviado para o(s) e-mail(s) já cadastrado(s) como operador no banco de dados dos Prestadores de Serviços.
                                                                O campo e-mail abaixo NÃO corresponde ao destinatário do Login e Senha.
                                                                Ao finalizar esse formulário, o envio do login e senha é feito automaticamente para o(s) prestador(es) de serviços.
                                                            </p>
                                                        </div>

                                                        <div className="space-y-6">
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-bold text-slate-800">Nome completo</label>
                                                                <input type="text" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-[#00D26A] font-medium" defaultValue="" />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-bold text-slate-800">Cargo</label>
                                                                <div className="relative">
                                                                    <select className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-[#00D26A] bg-white text-slate-700 font-medium appearance-none">
                                                                        <option value="">Escolha o cargo</option>
                                                                        <option value="diretor">Diretor</option>
                                                                        <option value="gerente">Gerente</option>
                                                                        <option value="operador">Operador</option>
                                                                    </select>
                                                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                                                </div>
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-bold text-slate-800">Email</label>
                                                                <input type="email" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-[#00D26A] font-medium" />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-bold text-slate-800">Celular</label>
                                                                <input type="text" placeholder="+55 00 0000-0000" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-[#00D26A] font-medium" />
                                                            </div>
                                                        </div>
                                                        
                                                        {selectedOfficialAssembler && String(selectedProviderType || '').toLowerCase().includes('oficial') && (
                                                            <>
                                                                <hr className="border-slate-100" />
                                                                <div className="space-y-4">
                                                                    <div className="space-y-1.5 text-slate-600">
                                                                        <p className="text-sm font-bold text-slate-800 uppercase">RAZÃO SOCIAL: <span className="font-normal">{selectedOfficialAssembler.razaoSocial || '-'}</span></p>
                                                                        <p className="text-sm font-bold text-slate-800 uppercase">NOME FANTASIA: <span className="font-normal">{selectedOfficialAssembler.nomeFantasia || '-'}</span></p>
                                                                        <p className="text-sm font-bold text-slate-800 uppercase">CNPJ/CPF: <span className="font-normal font-mono">{selectedOfficialAssembler.cnpj || '-'}</span></p>
                                                                        <p className="text-sm font-bold text-slate-800 uppercase">ENDEREÇO: <span className="font-normal">{selectedOfficialAssembler.endereco || '-'}</span></p>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}

                                                        <hr className="border-slate-100" />

                                                        <div className="space-y-4 text-sm font-bold text-slate-900 leading-relaxed">
                                                            <p>Declaramos estar cientes que, ao credenciarmos a empresa acima qualificada, somos co-responsáveis por quaisquer eventualidades ocasionadas por ela ou por terceiros a quem esta tenha franqueado o acesso ao pavilhão, e que a MONTADORA OFICIAL do evento não são responsáveis pela execução de serviços referentes à montagem e desmontagem do nosso estande.</p>
                                                            
                                                            <p>Confirmamos ainda que a montadora contratada tem conhecimento de todas as normas contidas no Manual Específico do Expositor.</p>
                                                        </div>

                                                        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8 border-t border-slate-100">
                                                            <div className="flex items-center gap-3 self-start sm:self-auto">
                                                                <button 
                                                                    onClick={() => setAgreed(!agreed)}
                                                                    className={cn(
                                                                        "w-6 h-6 rounded border flex items-center justify-center transition-colors shrink-0",
                                                                        agreed ? "bg-white border-slate-300 text-slate-800" : "bg-white border-slate-300 text-transparent"
                                                                    )}     
                                                                >
                                                                    <Check size={16} />
                                                                </button>
                                                                <label onClick={() => setAgreed(!agreed)} className="font-bold text-slate-800 text-sm cursor-pointer select-none">Declaro estar de acordo</label>
                                                            </div>
                                                            <button 
                                                                onClick={handleFinishForm} 
                                                                disabled={!agreed}
                                                                className={cn(
                                                                    "w-full sm:w-auto px-10 py-3 rounded-lg font-bold text-lg transition-all",
                                                                    agreed ? "bg-[#00D26A] text-white hover:bg-[#00b85c] shadow-lg shadow-emerald-200" : "bg-slate-100 text-slate-400 cursor-not-allowed"
                                                                )}
                                                            >
                                                                Finalizar
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Credenciais form type */}
                                {selectedForm.type === 'credenciais' && (
                                    <CredentialFormView form={selectedForm} exhibitor={exhibitor} onFinish={handleFinishForm} />
                                )}

                                {/* Fallback for other form types */}
                                {selectedForm.type !== 'credenciamento-montadora' && selectedForm.type !== 'prestador-servico' && selectedForm.type !== 'credenciais' && (
                                     <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
                                         <div className="bg-[#444444] text-white p-5">
                                             <h2 className="text-xl font-bold">Preenchimento de Informações</h2>
                                         </div>
                                         <div className="p-8 space-y-6">
                                            <p className="text-slate-500 font-medium">As informações deste formulário devem ser preenchidas abaixo.</p>
                                            
                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-slate-800">Campo de texto de exemplo</label>
                                                    <input type="text" className="w-full p-3 border border-slate-200 rounded-lg outline-none focus:border-[#00D26A] font-medium" />
                                                </div>
                                            </div>

                                            <div className="space-y-4 text-sm font-bold text-slate-900 leading-relaxed pt-8 border-t border-slate-100">
                                                <p>Confirmo a veracidade das informações enviadas por este canal e declaro estar de acordo com as regras estabelecidas pelo evento.</p>
                                            </div>

                                            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
                                                <div className="flex items-center gap-3 self-start sm:self-auto">
                                                    <button 
                                                        onClick={() => setAgreed(!agreed)}
                                                        className={cn(
                                                            "w-6 h-6 rounded border flex items-center justify-center transition-colors shrink-0",
                                                            agreed ? "bg-white border-slate-300 text-slate-800" : "bg-white border-slate-300 text-transparent"
                                                        )}     
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                    <label onClick={() => setAgreed(!agreed)} className="font-bold text-slate-800 text-sm cursor-pointer select-none">Declaro estar de acordo</label>
                                                </div>
                                                <button 
                                                    onClick={handleFinishForm} 
                                                    disabled={!agreed}
                                                    className={cn(
                                                        "w-full sm:w-auto px-10 py-3 rounded-lg font-bold text-lg transition-all",
                                                        agreed ? "bg-[#00D26A] text-white hover:bg-[#00b85c] shadow-lg shadow-emerald-200" : "bg-slate-100 text-slate-400 cursor-not-allowed"
                                                    )}
                                                >
                                                    Finalizar
                                                </button>
                                            </div>
                                         </div>
                                     </div>
                                )}
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>

        {/* --- WALKTHROUGH TUTORIAL SYSTEM OVERLAY --- */}
        <AnimatePresence>
            {showTutorial && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white rounded-[32px] border border-slate-100 shadow-2xl max-w-lg w-full overflow-hidden relative"
                    >
                        {/* Welcome Screen */}
                        {currentTutorialStepIndex === -1 ? (
                            <div className="p-8 space-y-6 text-center">
                                <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                                    <Rocket size={40} className="animate-bounce" />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                                        {event?.tutorial?.welcome?.[portalLanguage] || (
                                            portalLanguage === 'pt' ? "Bem-vindo ao Portal do Expositor!" :
                                            portalLanguage === 'en' ? "Welcome to the Exhibitor Portal!" :
                                            "¡Bienvenido al Portal del Expositor!"
                                        )}
                                    </h2>
                                    <p className="text-slate-500 text-sm leading-relaxed">
                                        {portalLanguage === 'pt' ? "Preparamos um tour interativo rápido para te apresentar as principais funcionalidades e seções do painel do seu estande." :
                                         portalLanguage === 'en' ? "We have prepared a quick interactive tour to introduce the main features and sections of your stand's dashboard." :
                                         "Hemos preparado un recorrido interactivo rápido para presentarle las funciones y secciones principales del panel de su stand."}
                                    </p>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button 
                                        onClick={handleSkipTutorial}
                                        className="flex-1 py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-2xl font-bold text-sm transition-all"
                                    >
                                        {portalLanguage === 'pt' ? 'Pular' : portalLanguage === 'en' ? 'Skip' : 'Saltar'}
                                    </button>
                                    <button 
                                        onClick={handleNextTutorialStep}
                                        className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-500/20"
                                    >
                                        {portalLanguage === 'pt' ? 'Começar Tour ➔' : portalLanguage === 'en' ? 'Start Tour ➔' : 'Iniciar Tour ➔'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            // Tour Steps Screen
                            (() => {
                                const steps = event?.tutorial?.steps || [];
                                const currentStep = steps[currentTutorialStepIndex];
                                if (!currentStep) return null;

                                    const explanation = currentStep[portalLanguage] || currentStep.pt || '';
                                
                                const targetMenuLabel = getTabLabel(currentStep.targetMenu);

                                return (
                                    <div className="p-8 space-y-6">
                                        <div className="flex justify-between items-center text-xs font-black text-slate-400 uppercase tracking-widest">
                                            <span>
                                                {portalLanguage === 'pt' ? 'Explorando o Menu' : portalLanguage === 'en' ? 'Exploring Menu' : 'Explorando Menú'}
                                            </span>
                                            <span>
                                                {currentTutorialStepIndex + 1} / {steps.length}
                                            </span>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                                <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shrink-0">
                                                    {renderMenuIcon(
                                                        (event?.menuLayout || []).find((m: any) => (m.originalId || m) === currentStep.targetMenu)?.icon || 'Layers',
                                                        'white',
                                                        false
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                                                        {portalLanguage === 'pt' ? 'Menu Selecionado' : portalLanguage === 'en' ? 'Selected Menu' : 'Menú Seleccionado'}
                                                    </h4>
                                                    <span className="font-extrabold text-slate-800 text-base">{targetMenuLabel}</span>
                                                </div>
                                            </div>

                                            <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl">
                                                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                                                    {explanation || (
                                                        portalLanguage === 'pt' ? 'Configure e visualize os detalhes desta seção.' :
                                                        portalLanguage === 'en' ? 'Configure and view the details of this section.' :
                                                        'Configure y visualice los detalles de esta sección.'
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-2">
                                            <button 
                                                onClick={handlePrevTutorialStep}
                                                className="px-4 py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-2xl font-bold text-sm transition-all flex items-center justify-center"
                                            >
                                                ➔
                                            </button>
                                            <button 
                                                onClick={handleSkipTutorial}
                                                className="px-4 py-3.5 border border-slate-100 hover:bg-slate-50 text-slate-400 rounded-2xl font-bold text-sm transition-all"
                                            >
                                                {portalLanguage === 'pt' ? 'Pular' : portalLanguage === 'en' ? 'Skip' : 'Saltar'}
                                            </button>
                                            <button 
                                                onClick={handleNextTutorialStep}
                                                className="flex-1 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                                            >
                                                {currentTutorialStepIndex === steps.length - 1 ? (
                                                    portalLanguage === 'pt' ? 'Concluir' : portalLanguage === 'en' ? 'Finish' : 'Concluir'
                                                ) : (
                                                    portalLanguage === 'pt' ? 'Próximo ➔' : portalLanguage === 'en' ? 'Next ➔' : 'Siguiente ➔'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>

        {/* Modal de detalhes do projeto e uploads da montadora */}
        <AnimatePresence>
            {isVerDetalhesOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                >
                    <motion.div
                        initial={{ scale: 0.95, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.95, y: 20 }}
                        className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative space-y-6"
                    >
                        <button
                            onClick={() => setIsVerDetalhesOpen(false)}
                            className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
                        >
                            <X size={20} />
                        </button>

                        <div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                                <Layers className="text-emerald-500" /> Detalhes do Projeto de Montagem
                            </h3>
                            <p className="text-sm font-medium text-slate-500 mt-1">
                                Gerencie e envie os arquivos exigidos pela organização do evento para a aprovação do seu estande.
                            </p>
                        </div>

                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Informações da Montadora</h4>
                            {montadora ? (
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="block text-xs font-bold text-slate-400">Nome da Empresa</span>
                                        <span className="font-extrabold text-slate-700">{montadora.name}</span>
                                    </div>
                                    <div>
                                        <span className="block text-xs font-bold text-slate-400">Responsável Técnico</span>
                                        <span className="font-extrabold text-slate-700">{montadora.responsavel}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-slate-400 uppercase">Nenhuma montadora cadastrada ainda</p>
                                    <button
                                        onClick={() => {
                                            setIsVerDetalhesOpen(false);
                                            handleIndicateMontadora();
                                        }}
                                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                                    >
                                        Indicar Montadora
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Documentos de Projeto Exigidos</h4>
                            {(() => {
                                const requiredConfigs = event?.projetosConfig || [
                                    { id: 'proj-1', title: 'Projeto Planta Baixa (Mobiliário e Cotas)', allowedTypes: ['PDF', 'DWG'] },
                                    { id: 'proj-2', title: 'Projeto Elétrico e Hidráulico', allowedTypes: ['PDF'] },
                                    { id: 'proj-3', title: 'ART / RRT de Montagem (CAU/CREA)', allowedTypes: ['PDF', 'JPEG', 'PNG'] }
                                ];

                                return (
                                    <div className="space-y-4">
                                        {requiredConfigs.map((config: any) => {
                                            const sub = projectSubmissions.find((s: any) => s.id === config.id);
                                            return (
                                                <div key={config.id} className="border border-slate-100 rounded-2xl p-5 hover:border-slate-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white shadow-sm">
                                                    <div className="space-y-1">
                                                        <h5 className="font-extrabold text-slate-800 text-sm">{config.title}</h5>
                                                        <p className="text-xs font-bold text-slate-400 uppercase">Formatos aceitos: {config.allowedTypes.join(', ')}</p>
                                                        {sub ? (
                                                            <div className="flex items-center gap-2 mt-2">
                                                                <span className="text-xs text-slate-500 font-medium">Arquivo: <strong className="text-slate-700 font-extrabold">{sub.fileName}</strong></span>
                                                                <span className="text-[10px] text-slate-400">({sub.uploadedAt})</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-amber-500 font-extrabold flex items-center gap-1 mt-2">
                                                                ● Pendente de envio
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-3 self-end md:self-center">
                                                        {sub && (
                                                            <span className={cn(
                                                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                                                                sub.status === 'Aprovado' ? "bg-emerald-50 text-emerald-600" :
                                                                sub.status === 'Aguardando Aprovação' ? "bg-amber-50 text-amber-600" :
                                                                "bg-red-50 text-red-600"
                                                            )}>
                                                                {sub.status}
                                                            </span>
                                                        )}

                                                        <label className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm">
                                                            <Download size={14} className="rotate-180" /> Enviar
                                                            <input
                                                                type="file"
                                                                className="hidden"
                                                                accept={(config.allowedTypes || []).map((t: string) => '.' + String(t || '').toLowerCase()).join(',')}
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (!file) return;
                                                                    const ext = file.name.split('.').pop()?.toUpperCase() || '';
                                                                    if (!config.allowedTypes.includes(ext)) {
                                                                        alert(`Formato inválido. Os formatos aceitos são: ${config.allowedTypes.join(', ')}`);
                                                                        return;
                                                                    }
                                                                    const now = new Date();
                                                                    const newSub = {
                                                                        id: config.id,
                                                                        title: config.title,
                                                                        allowedTypes: config.allowedTypes,
                                                                        fileName: file.name,
                                                                        status: 'Aguardando Aprovação',
                                                                        uploadedAt: now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                                                                    };
                                                                    const updated = projectSubmissions.map((s: any) => s.id === config.id ? newSub : s);
                                                                    if (!projectSubmissions.some((s: any) => s.id === config.id)) {
                                                                        updated.push(newSub);
                                                                    }
                                                                    setProjectSubmissions(updated);
                                                                    localStorage.setItem('project_submissions', JSON.stringify(updated));
                                                                    alert('Arquivo enviado com sucesso! Aguarde a aprovação do organizador.');
                                                                }}
                                                            />
                                                        </label>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })()}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Modal de Simulação de Envio de E-mail de Boas-Vindas */}
        <AnimatePresence>
            {showEmailSimulation && sentEmailPreviewUser && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                >
                    <motion.div
                        initial={{ scale: 0.95, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.95, y: 20 }}
                        className="bg-white rounded-3xl p-8 max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative space-y-6 text-slate-800"
                    >
                        <button
                            onClick={() => setShowEmailSimulation(false)}
                            className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                        >
                            <X size={20} />
                        </button>

                        <div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                                <Mail className="text-emerald-500 animate-pulse" /> Simulação de Envio de E-mail
                            </h3>
                            <p className="text-sm font-medium text-slate-500 mt-1">
                                Veja exatamente a mensagem de boas-vindas e o link que o usuário receberá para criar a senha de acesso ao portal do expositor.
                            </p>
                        </div>

                        {/* Email Client Layout Mockup */}
                        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm text-sm">
                            <div className="bg-slate-50 p-4 border-b border-slate-100 space-y-1.5 font-bold text-xs text-slate-500">
                                <div><span className="text-slate-400 font-medium">De:</span> portal-expositor@euvou.net.br</div>
                                <div><span className="text-slate-400 font-medium">Para:</span> {sentEmailPreviewUser.email || sentEmailPreviewUser.username}</div>
                                <div><span className="text-slate-400 font-medium">Assunto:</span> Acesso Liberado ao Portal do Expositor · {event?.name?.pt || 'Feira 2026'}</div>
                            </div>
                            
                            <div className="p-8 bg-white space-y-6 leading-relaxed">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold">
                                        {event?.name?.charAt(0) || 'E'}
                                    </div>
                                    <span className="font-extrabold text-slate-800 text-sm tracking-tight">{event?.name?.pt || 'Feira 2026'}</span>
                                </div>

                                <div className="space-y-4 font-sans text-slate-700">
                                    <p className="font-extrabold text-slate-950 text-base">Olá, {sentEmailPreviewUser.fullName || sentEmailPreviewUser.name || 'Administrador'}!</p>
                                    
                                    <p className="text-slate-600 font-medium text-sm">
                                        Você foi cadastrado pela empresa expositora <strong className="text-slate-900 font-extrabold">{exhibitor?.name}</strong> para ter acesso completo ao Portal do Expositor do evento <strong className="text-slate-900 font-extrabold">{event?.name?.pt || 'Feira 2026'}</strong>.
                                    </p>

                                    <p className="text-slate-600 font-medium text-sm">
                                        Com este acesso, você poderá cadastrar credenciais de estande, indicar montadoras, acompanhar prazos, baixar materiais de onboarding e muito mais.
                                    </p>

                                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-xs space-y-1 text-slate-500">
                                        <div className="font-extrabold text-slate-700">INFORMAÇÕES DE ACESSO:</div>
                                        <div><strong className="text-slate-600">Portal do Expositor:</strong> {event?.name?.pt || 'Feira 2026'}</div>
                                        <div><strong className="text-slate-600">Empresa:</strong> {exhibitor?.name}</div>
                                        <div><strong className="text-slate-600">E-mail Cadastrado:</strong> {sentEmailPreviewUser.email || sentEmailPreviewUser.username}</div>
                                    </div>

                                    <p className="text-slate-600 font-medium text-sm">
                                        Para criar sua senha pessoal e ativar sua conta, por favor clique no botão de ativação abaixo:
                                    </p>
                                </div>

                                {/* Access CTA Button */}
                                <div className="text-center py-4">
                                    <a
                                        href={`${window.location.origin}${window.location.pathname}?event=${event?.slug || 'slug'}&email=${encodeURIComponent(sentEmailPreviewUser.email || sentEmailPreviewUser.username)}&set_password=true`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-block bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-8 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 hover:-translate-y-0.5 transition-all text-xs uppercase tracking-wider text-center cursor-pointer"
                                    >
                                        Criar Minha Senha de Acesso
                                    </a>
                                </div>

                                <div className="border-t border-slate-100 pt-6 text-center text-[11px] font-bold text-slate-400">
                                    Esta é uma mensagem automática enviada através da plataforma de gestão de eventos EUVOU.
                                </div>
                            </div>
                        </div>

                        {/* Trigger controls */}
                        <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                            <button
                                onClick={() => setShowEmailSimulation(false)}
                                className="px-6 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-2xl font-bold text-xs transition-all cursor-pointer"
                            >
                                Fechar visualização
                            </button>
                            <button
                                onClick={executeSendAccessEmailSimulated}
                                disabled={emailStatus === 'sending'}
                                className={cn(
                                    "px-8 py-3 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer",
                                    emailStatus === 'sent' 
                                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                                        : "bg-slate-900 hover:bg-slate-800 text-white shadow-md active:scale-95"
                                )}
                            >
                                {emailStatus === 'idle' && (
                                    <>
                                        <Mail size={14} />
                                        Disparar E-mail (Enviar)
                                    </>
                                )}
                                {emailStatus === 'sending' && (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Disparando e-mail...
                                    </>
                                )}
                                {emailStatus === 'sent' && (
                                    <>
                                        <Check size={14} strokeWidth={2.5} />
                                        E-mail Enviado!
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
}
