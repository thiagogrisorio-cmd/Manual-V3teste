import React, { useState } from 'react';
import { Search, Plus, Edit2, Copy, ExternalLink, Check, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Client } from '../types/client';

interface ClientsProps {
  initialView?: 'list' | 'create';
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  onAccessWorkspace?: (client: Client) => void;
}

const emptyFormData: Omit<Client, 'id'> = {
  name: '',
  tags: [],
  color: 'emerald',
  active: true,
  tipoDocumento: 'CNPJ',
  cnpj: '',
  cpf: '',
  simplesNacional: 'NÃO',
  nomeFantasia: '',
  razaoSocial: '',
  cep: '',
  endereco: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  pais: 'BR',
  estado: '',
  telefone: '',
  celular: '',
  website: '',
  email: '',
  observacao: '',
  associadoSindiprom: false,
  associadoAbrace: false,
  plan: '',
  contatoNome: '',
  contatoCelular: '',
  contatoEmail: '',
  isOrganizador: false,
  isPrestador: false,
  plans: []
};

export const Clients: React.FC<ClientsProps> = ({ 
  initialView = 'list',
  clients,
  setClients,
  onAccessWorkspace
}) => {
  const [view, setView] = useState<'list' | 'create'>(initialView);
  const [formData, setFormData] = useState<Omit<Client, 'id'>>(emptyFormData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [ddi, setDdi] = useState('+55');
  const [isFinished, setIsFinished] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreateNew = () => {
    setFormData(emptyFormData);
    setEditingId(null);
    setStep(1);
    setView('create');
  };

  const handleEdit = (client: Client) => {
    const { id, ...rest } = client;
    setFormData(rest);
    setEditingId(id);
    setStep(1);
    setView('create');
  };

  const handleToggleActive = (id: string) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  const handleFinish = () => {
    if (!formData.plan) {
      alert('Por favor, selecione um plano para o cliente.');
      return;
    }
    const updatedClient: Client = {
      ...formData,
      id: editingId || Math.random().toString(36).substr(2, 9),
      name: formData.nomeFantasia || formData.razaoSocial || 'Novo Cliente',
      tags: [],
      color: 'emerald'
    };

    if (editingId) {
      setClients(prev => prev.map(c => c.id === editingId ? updatedClient : c));
    } else {
      setClients(prev => [updatedClient, ...prev]);
    }

    setIsFinished(true);
    setTimeout(() => {
      setIsFinished(false);
      setView('list');
      setStep(1);
      setFormData(emptyFormData);
      setEditingId(null);
    }, 2500);
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.cnpj.includes(searchTerm)
  );

  const renderList = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Clientes</h1>
        <button 
          onClick={handleCreateNew}
          className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Criar
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">Buscar Cliente por CNPJ ou Nome do Cliente</p>
        <div className="relative max-w-md">
          <input 
            type="text" 
            placeholder="Buscar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <select className="bg-transparent text-sm font-medium text-slate-600 dark:text-zinc-400 outline-none">
          <option value="all" className="dark:bg-zinc-950">Ativado</option>
          <option value="inactive" className="dark:bg-zinc-950">Desativado</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredClients.map((client) => (
          <div key={client.id} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm overflow-hidden transition-all duration-300">
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div 
                  onClick={() => handleToggleActive(client.id)}
                  className={cn(
                    "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                    client.active ? "bg-emerald-500" : "bg-slate-300 dark:bg-zinc-700"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                    client.active ? "right-1" : "left-1"
                  )} />
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-800 dark:text-white">{client.name}</span>
                  <div className="flex gap-2 items-center">
                    <span className="text-xs text-slate-400 dark:text-zinc-500">{client.cnpj}</span>
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-full">{client.plan}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 border-l border-slate-100 dark:border-zinc-800/60 pl-3 ml-2">
                  <button 
                    onClick={() => onAccessWorkspace?.(client)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:hover:bg-indigo-900/40 rounded-lg transition-colors"
                    title="Acesso Administrativo ao Workspace"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Workspace
                  </button>
                  <button 
                    onClick={() => handleEdit(client)}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
                    title="Editar Cliente"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCreate = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <button 
          onClick={() => setView('list')}
          className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
        >
          ← Voltar para lista
        </button>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          {editingId ? 'Editar Cliente' : 'Novo Cliente'}
        </h1>
        <div className="w-20" />
      </div>

      <div className="space-y-8">
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Dados da empresa</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Tipo de documento</label>
              <select 
                value={formData.tipoDocumento}
                onChange={(e) => setFormData({ ...formData, tipoDocumento: e.target.value as 'CNPJ' | 'CPF' })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white"
              >
                <option value="CNPJ" className="dark:bg-zinc-950">CNPJ</option>
                <option value="CPF" className="dark:bg-zinc-950">CPF</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">{formData.tipoDocumento}</label>
              <input 
                type="text" 
                value={formData.tipoDocumento === 'CNPJ' ? formData.cnpj : formData.cpf}
                onChange={(e) => setFormData({ ...formData, [formData.tipoDocumento === 'CNPJ' ? 'cnpj' : 'cpf']: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Nome Fantasia</label>
              <input 
                type="text" 
                value={formData.nomeFantasia}
                onChange={(e) => setFormData({ ...formData, nomeFantasia: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Razão Social</label>
              <input 
                type="text" 
                value={formData.razaoSocial}
                onChange={(e) => setFormData({ ...formData, razaoSocial: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">CEP</label>
              <input 
                type="text" 
                value={formData.cep}
                onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Endereço</label>
              <input 
                type="text" 
                value={formData.endereco}
                onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Número</label>
              <input 
                type="text" 
                value={formData.numero}
                onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Complemento</label>
              <input 
                type="text" 
                value={formData.complemento}
                onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Bairro</label>
              <input 
                type="text" 
                value={formData.bairro}
                onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Cidade</label>
              <input 
                type="text" 
                value={formData.cidade}
                onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">País</label>
              <input 
                type="text" 
                value={formData.pais}
                onChange={(e) => setFormData({ ...formData, pais: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">UF</label>
              <input 
                type="text" 
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Telefone</label>
              <input 
                type="text" 
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Celular</label>
              <input 
                type="text" 
                value={formData.celular}
                onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Site</label>
              <input 
                type="text" 
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">E-mail</label>
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Observação</label>
              <textarea 
                value={formData.observacao}
                onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-900">Dados do contato</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Nome do contato</label>
                  <input 
                    type="text" 
                    value={formData.contatoNome}
                    onChange={(e) => setFormData({ ...formData, contatoNome: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Celular</label>
                  <input 
                    type="text" 
                    value={formData.contatoCelular}
                    onChange={(e) => setFormData({ ...formData, contatoCelular: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">E-mail</label>
                  <input 
                    type="email" 
                    value={formData.contatoEmail}
                    onChange={(e) => setFormData({ ...formData, contatoEmail: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
                  />
                </div>
                
                {/* Financeiro do cliente */}
                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900">Financeiro do cliente</h2>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-slate-700">Planos vigentes</h3>
                      {formData.plans.filter(p => p.status !== 'CANCELADO').map(plan => (
                        <div key={plan.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg border border-slate-100">
                          <div>
                            <p className="font-medium text-slate-800">{plan.name}</p>
                            <p className="text-xs text-slate-500">Uso: {plan.usageUsed}/{plan.usageTotal} | Expira: {plan.expiryDate}</p>
                          </div>
                          <span className={cn(
                            "text-xs font-bold px-2 py-1 rounded",
                            plan.status === 'PAGO' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                          )}>{plan.status}</span>
                        </div>
                      ))}
                      {formData.plans.filter(p => p.status !== 'CANCELADO').length === 0 && <p className="text-sm text-slate-400">Nenhum plano vigente.</p>}
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-slate-700">Planos expirados</h3>
                      {formData.plans.filter(p => p.status === 'CANCELADO').map(plan => (
                        <div key={plan.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg border border-slate-100">
                          <div>
                            <p className="font-medium text-slate-800">{plan.name}</p>
                            <p className="text-xs text-slate-500">Uso: {plan.usageUsed}/{plan.usageTotal} | Expirou: {plan.expiryDate}</p>
                          </div>
                          <span className="text-xs font-bold px-2 py-1 rounded bg-slate-200 text-slate-600">CANCELADO</span>
                        </div>
                      ))}
                      {formData.plans.filter(p => p.status === 'CANCELADO').length === 0 && <p className="text-sm text-slate-400">Nenhum plano expirado.</p>}
                    </div>

                    <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-lg text-sm font-medium text-slate-500 hover:border-emerald-500 hover:text-emerald-600 transition-colors">
                      Adicionar eventos manualmente e cobrar
                    </button>
                    
                    <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-colors">
                      Gerar cobrança (Link de pagamento)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button 
        onClick={handleFinish}
        className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-xl font-bold transition-colors shadow-sm"
      >
        Concluir
      </button>
    </div>
  );

  return (
    <div className="h-full relative">
      <AnimatePresence>
        {isFinished && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-[#00D26A] w-full max-w-md aspect-[16/9] rounded-[40px] shadow-2xl flex flex-col items-center justify-center gap-6 text-white"
            >
              <h2 className="text-4xl font-bold tracking-tight">Finalizado</h2>
              <div className="w-24 h-24 rounded-full border-4 border-white flex items-center justify-center">
                <Check className="w-12 h-12 stroke-[4px]" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {view === 'list' ? renderList() : renderCreate()}
    </div>
  );
};
