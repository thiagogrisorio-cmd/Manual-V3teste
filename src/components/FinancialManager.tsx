import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, Search, DollarSign, Calendar, TrendingUp, Users, 
  Filter, FileText, CheckCircle2, Clock, AlertCircle, X,
  ArrowUpRight, ArrowDownRight, Edit2, Save, MoreHorizontal,
  ChevronDown, ChevronRight, Hash, Building2, User2, Send, RefreshCcw
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface BillingItem {
    billingId: string;
    billingName: string;
    total: number;
    status: 'ABERTO' | 'PAGO' | 'CORTESIA' | 'EMPENHO' | 'CANCELADO';
    eventInfo: { id: string; name: string };
    exhibitorInfo: { id: string; name: string; legalName: string; docNumber: string };
    installments: any[];
    discount?: number;
    surcharge?: number;
    localStorageKey?: string;
    exhibitorId?: string;
    contractId?: string;
}

export const FinancialManager: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('TODOS');
    const [editingBilling, setEditingBilling] = useState<BillingItem | null>(null);
    const [editData, setEditData] = useState({
        discount: 0,
        surcharge: 0,
        installments: [] as any[]
    });

    const allBillingItems = useMemo(() => {
        const items: BillingItem[] = [];
        const keys = Object.keys(localStorage);
        const events = JSON.parse(localStorage.getItem('events') || '[]');
        
        keys.forEach(key => {
            if (key.startsWith('event-exhibitors-')) {
                const eventId = key.replace('event-exhibitors-', '');
                const event = events.find((e: any) => String(e.id) === eventId);
                const exhibitors = JSON.parse(localStorage.getItem(key) || '[]');
                exhibitors.forEach((ex: any) => {
                    if (!ex) return;
                    (ex.contracts || []).forEach((contract: any) => {
                        if (contract.billing) {
                            items.push({
                                ...contract.billing,
                                eventInfo: {
                                    id: eventId,
                                    name: event?.title || event?.name || 'Evento Desconhecido'
                                },
                                exhibitorInfo: {
                                    id: ex.id,
                                    name: ex.name || 'Expositor Sem Nome',
                                    legalName: ex.legalName || '',
                                    docNumber: ex.docNumber || ''
                                },
                                localStorageKey: key,
                                exhibitorId: ex.id,
                                contractId: contract.id
                            });
                        }
                    });
                });
            }
        });
        return items;
    }, []);

    const filteredItems = useMemo(() => {
        return allBillingItems.filter(item => {
            const matchesSearch = 
                String(item.billingId || '').includes(searchTerm) ||
                (item.exhibitorInfo?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (item.exhibitorInfo?.legalName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                String(item.exhibitorInfo?.docNumber || '').includes(searchTerm);
            
            const matchesStatus = statusFilter === 'TODOS' || item.status === statusFilter;
            
            return matchesSearch && matchesStatus;
        });
    }, [allBillingItems, searchTerm, statusFilter]);

    const stats = useMemo(() => {
        const activeItems = allBillingItems.filter(i => i.status !== 'CANCELADO');
        const openItems = activeItems.filter(i => i.status === 'ABERTO');
        const paidItems = activeItems.filter(i => i.status === 'PAGO');
        const complimentaryItems = activeItems.filter(i => i.status === 'CORTESIA');

        const totalValue = activeItems.reduce((acc, i) => acc + (i.total || 0), 0);
        const openValue = openItems.reduce((acc, i) => acc + (i.total || 0), 0);
        const paidValue = paidItems.reduce((acc, i) => acc + (i.total || 0), 0);
        const euVouValue = totalValue * 0.05;

        return {
            count: activeItems.length,
            openCount: openItems.length,
            paidCount: paidItems.length,
            complimentaryCount: complimentaryItems.length,
            totalValue,
            openValue,
            paidValue,
            euVouValue
        };
    }, [allBillingItems]);

    const handleSaveEdit = () => {
        if (!editingBilling) return;

        const updatedBilling = {
            ...editingBilling,
            discount: editData.discount,
            surcharge: editData.surcharge,
            installments: editData.installments,
            total: (editingBilling.total - (editData.discount || 0) + (editData.surcharge || 0))
        };

        // Persist back to localStorage
        const key = (editingBilling as any).localStorageKey;
        const exhibitors = JSON.parse(localStorage.getItem(key) || '[]');
        const updatedExhibitors = exhibitors.map((ex: any) => {
            if (!ex) return ex;
            if (ex.id === (editingBilling as any).exhibitorId) {
                return {
                    ...ex,
                    contracts: (ex.contracts || []).map((c: any) => {
                        if (c?.id === (editingBilling as any).contractId) {
                            return { ...c, billing: updatedBilling };
                        }
                        return c;
                    })
                };
            }
            return ex;
        });

        localStorage.setItem(key, JSON.stringify(updatedExhibitors));
        setEditingBilling(null);
        window.location.reload(); // Quick refresh to update data
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Financeiro e Faturamento</h1>
                    <p className="text-slate-500 dark:text-zinc-400 mt-1">Visão geral financeira de todos os eventos do sistema</p>
                </div>
            </div>

            {/* Stats Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Pedidos Geral', value: stats.count, icon: Hash, color: 'indigo' },
                    { label: 'Pedidos em Aberto', value: stats.openCount, icon: Clock, color: 'amber' },
                    { label: 'Pedidos Pagos', value: stats.paidCount, icon: CheckCircle2, color: 'emerald' },
                    { label: 'Cortesia', value: stats.complimentaryCount, icon: TrendingUp, color: 'slate' },
                ].map((stat, i) => (
                    <div key={`stat-count-${i}`} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-[32px] border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center gap-4 transition-all hover:scale-[1.02] duration-300">
                        <div className={cn("p-4 rounded-2xl", `bg-${stat.color}-50 dark:bg-${stat.color}-950/40 text-${stat.color}-500 dark:text-${stat.color}-400`)}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                        </div>
                    </div>
                ))}

                {[
                    { label: 'Valor Total Pedidos', value: stats.totalValue, icon: DollarSign, color: 'indigo' },
                    { label: 'Total em Aberto', value: stats.openValue, icon: AlertCircle, color: 'amber' },
                    { label: 'Total Pagos', value: stats.paidValue, icon: CheckCircle2, color: 'emerald' },
                    { label: 'Total euVou (5%)', value: stats.euVouValue, icon: TrendingUp, color: 'blue' },
                ].map((stat, i) => (
                    <div key={`stat-value-${i}`} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-[32px] border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center gap-4 transition-all hover:scale-[1.02] duration-300">
                        <div className={cn("p-4 rounded-2xl", `bg-${stat.color}-50 dark:bg-${stat.color}-950/40 text-${stat.color}-500 dark:text-${stat.color}-400`)}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">R$ {stat.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-[32px] border border-slate-100 dark:border-zinc-800/60 shadow-sm flex flex-wrap items-center gap-6">
                <div className="flex-1 min-w-[300px] relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Buscar por Nº Cobrança, Nome, Razão Social ou CNPJ..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-100 dark:border-zinc-800/60 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white font-medium"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase">Status:</span>
                    <select 
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="px-6 py-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-100 dark:border-zinc-800/60 rounded-2xl outline-none text-slate-700 dark:text-zinc-300 font-bold text-sm min-w-[180px]"
                    >
                        <option value="TODOS">TODOS STATUS</option>
                        <option value="ABERTO">ABERTO</option>
                        <option value="PAGO">PAGO</option>
                        <option value="CORTESIA">CORTESIA</option>
                        <option value="EMPENHO">EMPENHO</option>
                        <option value="CANCELADO">CANCELADO</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md rounded-[40px] border border-slate-100 dark:border-zinc-800/60 overflow-hidden shadow-sm transition-all duration-300">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-zinc-900/50">
                            <th className="px-8 py-6 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Nº Cobrança</th>
                            <th className="px-8 py-6 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Expositor</th>
                            <th className="px-8 py-6 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Cobrança</th>
                            <th className="px-8 py-6 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Valor Total</th>
                            <th className="px-8 py-6 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Status</th>
                            <th className="px-8 py-6 text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                        {filteredItems.map((item, index) => (
                            <tr key={`${item.billingId || 'billing'}-${item.contractId || index}`} className="hover:bg-slate-50/30 dark:hover:bg-zinc-800/20 transition-colors group">
                                <td className="px-8 py-6">
                                    <span className="px-3 py-1 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 rounded-lg text-xs font-bold font-mono tracking-tight">{item.billingId}</span>
                                </td>
                                <td>
                                    <div className="px-8 py-6">
                                        <p className="font-bold text-slate-900 dark:text-white leading-none">{item.exhibitorInfo?.name || 'Sem nome'}</p>
                                        <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">{item.exhibitorInfo?.legalName || ''}</p>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">{item.billingName}</p>
                                    <p className="text-[10px] font-bold text-emerald-500 uppercase mt-0.5">{item.eventInfo?.name || 'Evento'}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <p className="font-bold text-slate-900 dark:text-white text-lg font-sans">R$ {item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <div className={cn(
                                        "px-4 py-1.5 rounded-full text-[10px] font-bold inline-flex items-center gap-2",
                                        item.status === 'PAGO' ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" :
                                        item.status === 'ABERTO' ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400" :
                                        item.status === 'CANCELADO' ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400" :
                                        "bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                                    )}>
                                        <div className={cn("w-1.5 h-1.5 rounded-full", 
                                            item.status === 'PAGO' ? "bg-emerald-500" :
                                            item.status === 'ABERTO' ? "bg-amber-500" :
                                            item.status === 'CANCELADO' ? "bg-red-500" :
                                            "bg-slate-400"
                                        )} />
                                        {item.status}
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <button 
                                        onClick={() => {
                                            setEditingBilling(item);
                                            setEditData({
                                                discount: item.discount || 0,
                                                surcharge: item.surcharge || 0,
                                                installments: [...item.installments]
                                            });
                                        }}
                                        className="p-3 bg-white dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800/60 text-slate-400 dark:text-zinc-500 hover:text-indigo-500 dark:hover:text-indigo-400 hover:border-indigo-100 dark:hover:border-indigo-950 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-2xl transition-all"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredItems.length === 0 && (
                    <div className="py-24 text-center dark:bg-zinc-900/20">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4">
                            <DollarSign className="text-slate-200 dark:text-zinc-700" size={32} />
                        </div>
                        <p className="text-slate-500 dark:text-zinc-500 font-medium">Nenhuma cobrança encontrada.</p>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {editingBilling && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setEditingBilling(null)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-zinc-950 w-full max-w-2xl rounded-[40px] shadow-2xl border border-transparent dark:border-zinc-800/60 relative overflow-hidden"
                        >
                            <div className="p-8 border-b border-slate-100 dark:border-zinc-800/60 flex justify-between items-center bg-slate-50/50 dark:bg-zinc-900/50">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Gerenciar Cobrança</h3>
                                    <p className="text-sm text-slate-500 dark:text-zinc-400 font-mono tracking-tight">Referência #{editingBilling.billingId}</p>
                                </div>
                                <button onClick={() => setEditingBilling(null)} className="p-2 text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            
                            <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
                                {/* Customer Info */}
                                <div className="grid grid-cols-2 gap-6 bg-slate-50 dark:bg-zinc-900/40 p-6 rounded-3xl border border-slate-100 dark:border-zinc-800/60">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase mb-1">Empresa</p>
                                        <p className="font-bold text-slate-900 dark:text-white">{editingBilling.exhibitorInfo?.name || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase mb-1">CNPJ/CPF</p>
                                        <p className="font-bold text-slate-900 dark:text-white">{editingBilling.exhibitorInfo?.docNumber || 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Financial Controls */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase ml-1">Desconto (R$)</label>
                                        <input 
                                            type="number"
                                            value={editData.discount}
                                            onChange={e => setEditData({...editData, discount: parseFloat(e.target.value) || 0})}
                                            className="w-full p-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-100 dark:border-zinc-800/60 rounded-2xl font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase ml-1">Acréscimo (R$)</label>
                                        <input 
                                            type="number"
                                            value={editData.surcharge}
                                            onChange={e => setEditData({...editData, surcharge: parseFloat(e.target.value) || 0})}
                                            className="w-full p-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-100 dark:border-zinc-800/60 rounded-2xl font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Installments List (Due Date Editing) */}
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                                        <Calendar size={14} className="text-indigo-500 dark:text-indigo-400" /> Vencimentos das Parcelas
                                    </h4>
                                    <div className="space-y-2">
                                        {editData.installments.map((inst, idx) => (
                                            <div key={inst.id || `inst-${idx}`} className="p-4 bg-white dark:bg-zinc-900/30 border border-slate-100 dark:border-zinc-800/60 rounded-2xl flex items-center justify-between shadow-sm">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-slate-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500 dark:text-zinc-400">{idx + 1}</div>
                                                    <span className="text-sm font-bold text-slate-700 dark:text-zinc-300">{inst.description}</span>
                                                </div>
                                                <input 
                                                    type="date"
                                                    value={inst.dueDate}
                                                    onChange={e => {
                                                        const newInst = [...editData.installments];
                                                        newInst[idx].dueDate = e.target.value;
                                                        setEditData({...editData, installments: newInst});
                                                    }}
                                                    className="bg-slate-50 dark:bg-zinc-900/50 p-2 rounded-xl text-xs font-bold text-slate-600 dark:text-zinc-300 border border-slate-100 dark:border-zinc-800/60 outline-none"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Administrative Info */}
                                <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-6 rounded-[32px] border border-indigo-100 dark:border-indigo-900/30">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl text-indigo-500 dark:text-indigo-400 shadow-sm">
                                                <TrendingUp size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-indigo-400 dark:text-indigo-500 uppercase tracking-widest">Valor euVou (5%)</p>
                                                <p className="text-lg font-bold text-slate-900 dark:text-white">R$ {(editingBilling.total * 0.05).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase mb-1">Valor Final Líquido</p>
                                            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">R$ {(editingBilling.total - (editData.discount || 0) + (editData.surcharge || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-slate-50 dark:bg-zinc-900/40 border-t border-slate-100 dark:border-zinc-800/60 flex gap-4">
                                <button onClick={() => setEditingBilling(null)} className="flex-1 py-4 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800/60 text-slate-600 dark:text-zinc-300 rounded-2xl font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all">Cancelar</button>
                                <button onClick={handleSaveEdit} className="flex-1 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold shadow-lg shadow-slate-900/10 transition-all hover:bg-slate-800 dark:hover:bg-slate-100">
                                    Salvar Alterações
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
