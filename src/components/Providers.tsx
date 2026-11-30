import React, { useState } from 'react';
import { Search, Plus, Edit2, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Client } from '../types/client';

interface ProvidersProps {
  initialView?: 'list' | 'create' | 'projects';
  providers: Client[];
  setProviders: React.Dispatch<React.SetStateAction<Client[]>>;
  events?: any[];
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
  dataInicioSindiprom: '',
  dataInicioAbrace: '',
  plan: '',
  plans: [],
  contatoNome: '',
  contatoCelular: '',
  contatoEmail: '',
  isOrganizador: false,
  isPrestador: true
};

const initialProjectsList = [
  { id: 'proj-1', exhibitor: 'TechSpace Solutions', stand: '#10', contractor: 'Tech House Tecnologia', fileTitle: 'Projeto Planta Baixa (Mobiliário e Cotas)', fileName: 'planta_baixa_v2.dwg', size: '4.2 MB', date: '12/08/2026 14:32', status: 'Aprovado' },
  { id: 'proj-2', exhibitor: 'TechSpace Solutions', stand: '#10', contractor: 'Tech House Tecnologia', fileTitle: 'Projeto Elétrico e Hidráulico', fileName: 'eletrico_final.pdf', size: '1.8 MB', date: '12/08/2026 14:35', status: 'Aprovado' },
  { id: 'proj-3', exhibitor: 'TechSpace Solutions', stand: '#10', contractor: 'Tech House Tecnologia', fileTitle: 'ART / RRT de Montagem (CAU/CREA)', fileName: 'art_crea_firmada.pdf', size: '2.5 MB', date: '12/08/2026 15:01', status: 'Aprovado' },
  { id: 'proj-4', exhibitor: 'Alpha Corp', stand: '#14', contractor: 'MontaEx Pro Ltda.', fileTitle: 'Projeto Planta Baixa', fileName: 'planta_alpha.dwg', size: '3.9 MB', date: '12/08/2026 16:20', status: 'Aguardando Aprovação' },
  { id: 'proj-5', exhibitor: 'Alpha Corp', stand: '#14', contractor: 'MontaEx Pro Ltda.', fileTitle: 'ART de Montagem', fileName: 'art_alpha_v1.pdf', size: '1.2 MB', date: '12/08/2026 16:22', status: 'Aguardando Aprovação' }
];

export const Providers: React.FC<ProvidersProps> = ({ 
  initialView = 'list',
  providers,
  setProviders,
  events = []
}) => {
  const [view, setView] = useState<'list' | 'create' | 'projects'>(initialView);
  const [formData, setFormData] = useState<Omit<Client, 'id'>>(emptyFormData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [isProjectsDropdownOpen, setIsProjectsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [localProjects, setLocalProjects] = useState(() => {
    const saved = localStorage.getItem('provider_projects_eval');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return initialProjectsList;
  });

  const handleCreateNew = () => {
    setFormData(emptyFormData);
    setEditingId(null);
    setView('create');
  };

  const handleEdit = (provider: Client) => {
    const { id, ...rest } = provider;
    setFormData(rest);
    setEditingId(id);
    setView('create');
  };

  const handleToggleActive = (id: string) => {
    setProviders(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  const handleFinish = () => {
    const updatedProvider: Client = {
      ...formData,
      id: editingId || Math.random().toString(36).substr(2, 9),
      name: formData.nomeFantasia || formData.razaoSocial || 'Novo Prestador',
      tags: [],
      color: 'emerald'
    };

    if (editingId) {
      setProviders(prev => prev.map(c => c.id === editingId ? updatedProvider : c));
    } else {
      setProviders(prev => [updatedProvider, ...prev]);
    }

    setIsFinished(true);
    setTimeout(() => {
      setIsFinished(false);
      setView('list');
      setFormData(emptyFormData);
      setEditingId(null);
    }, 2500);
  };

  const filteredProviders = providers.filter(c => 
    String(c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    String(c.cnpj || '').includes(searchTerm)
  );

  const renderList = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Prestadores</h1>
        <button 
          onClick={handleCreateNew}
          className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Criar
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">Buscar Prestador por CNPJ ou Nome</p>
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

      <div className="space-y-4">
        {filteredProviders.map((provider) => (
          <div key={provider.id} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm overflow-hidden transition-all duration-300">
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div 
                  onClick={() => handleToggleActive(provider.id)}
                  className={cn(
                    "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                    provider.active ? "bg-emerald-500" : "bg-slate-300 dark:bg-zinc-700"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                    provider.active ? "right-1" : "left-1"
                  )} />
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-800 dark:text-white">{provider.name}</span>
                  <span className="text-xs text-slate-400 dark:text-zinc-500">{provider.cnpj}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 border-l border-slate-100 dark:border-zinc-800/60 pl-3 ml-2">
                  <button 
                    onClick={() => handleEdit(provider)}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
                    title="Editar Prestador"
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
          {editingId ? 'Editar Prestador' : 'Novo Prestador'}
        </h1>
        <div className="w-20" />
      </div>

      <div className="space-y-8">
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-32 h-32 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50 overflow-hidden relative group">
            {formData.logo ? (
              <img src={formData.logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-slate-400 font-semibold text-sm">Seu Logo</span>
            )}
            <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center transition-all cursor-pointer">
              <span className="text-white text-xs font-bold">Alterar</span>
            </div>
            <input 
              type="file" 
              accept="image/png, image/jpeg"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const reader = new FileReader();
                  reader.onload = (e) => setFormData({ ...formData, logo: e.target?.result as string });
                  reader.readAsDataURL(e.target.files[0]);
                }
              }}
            />
          </div>
          <p className="text-xs text-slate-500">PNG ou JPEG (200x200px recomendados)</p>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Dados da empresa</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Tipo de documento</label>
              <select 
                value={formData.tipoDocumento}
                onChange={(e) => setFormData({ ...formData, tipoDocumento: e.target.value as 'CNPJ' | 'CPF' | 'OUTRO DOCUMENTO' })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="CNPJ">CNPJ</option>
                <option value="CPF">CPF</option>
                <option value="OUTRO DOCUMENTO">OUTRO DOCUMENTO</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">{formData.tipoDocumento}</label>
              <input 
                type="text" 
                value={formData.tipoDocumento === 'CNPJ' ? formData.cnpj : formData.cpf}
                onChange={(e) => setFormData({ ...formData, [formData.tipoDocumento === 'CNPJ' ? 'cnpj' : 'cpf']: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Nome Fantasia</label>
              <input 
                type="text" 
                value={formData.nomeFantasia}
                onChange={(e) => setFormData({ ...formData, nomeFantasia: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Razão Social</label>
              <input 
                type="text" 
                value={formData.razaoSocial}
                onChange={(e) => setFormData({ ...formData, razaoSocial: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">CEP</label>
              <input 
                type="text" 
                value={formData.cep}
                onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Endereço</label>
              <input 
                type="text" 
                value={formData.endereco}
                onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Número</label>
              <input 
                type="text" 
                value={formData.numero}
                onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Complemento</label>
              <input 
                type="text" 
                value={formData.complemento}
                onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Bairro</label>
              <input 
                type="text" 
                value={formData.bairro}
                onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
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
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Essa empresa é associada à ABRACE?</label>
              <select 
                value={formData.associadoAbrace ? 'SIM' : 'NÃO'}
                onChange={(e) => setFormData({ ...formData, associadoAbrace: e.target.value === 'SIM' })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="SIM">Sim</option>
                <option value="NÃO">Não</option>
              </select>
            </div>
            {formData.associadoAbrace && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Desde que data:</label>
                <input 
                  type="text" 
                  placeholder="DD/MM/AAAA"
                  value={formData.dataInicioAbrace || ''}
                  onChange={(e) => setFormData({ ...formData, dataInicioAbrace: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
                />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Essa empresa é associada ao SINDIPROM?</label>
              <select 
                value={formData.associadoSindiprom ? 'SIM' : 'NÃO'}
                onChange={(e) => setFormData({ ...formData, associadoSindiprom: e.target.value === 'SIM' })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="SIM">Sim</option>
                <option value="NÃO">Não</option>
              </select>
            </div>
            {formData.associadoSindiprom && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Desde que data:</label>
                <input 
                  type="text" 
                  placeholder="DD/MM/AAAA"
                  value={formData.dataInicioSindiprom || ''}
                  onChange={(e) => setFormData({ ...formData, dataInicioSindiprom: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" 
                />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Simples Nacional</label>
              <select 
                value={formData.simplesNacional}
                onChange={(e) => setFormData({ ...formData, simplesNacional: e.target.value as 'SIM' | 'NÃO' })}
                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="SIM">SIM</option>
                <option value="NÃO">NÃO</option>
              </select>
            </div>
            {events && events.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Prestador Oficial no Evento</label>
                <div className="flex flex-col gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {events.map((ev: any) => (
                    <label key={ev.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded-lg transition-colors">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                        checked={formData.oficialEmEventos?.includes(ev.id) || false}
                        onChange={(e) => {
                          const current = formData.oficialEmEventos || [];
                          if (e.target.checked) {
                            setFormData({ ...formData, oficialEmEventos: [...current, ev.id] });
                          } else {
                            setFormData({ ...formData, oficialEmEventos: current.filter((id: string) => id !== ev.id) });
                          }
                        }}
                      />
                      <span className="text-sm text-slate-700 font-medium">{ev.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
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
                  <label className="text-sm font-semibold text-slate-700">Cargo</label>
                  <input 
                    type="text" 
                    value={formData.contatoCargo || ''}
                    onChange={(e) => setFormData({ ...formData, contatoCargo: e.target.value })}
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

  const renderProjects = () => {

    const handleApprove = (id: string) => {
      const updated = localProjects.map(p => p.id === id ? { ...p, status: 'Aprovado' } : p);
      setLocalProjects(updated);
      localStorage.setItem('provider_projects_eval', JSON.stringify(updated));
      
      // Also update exhibitor portal projects
      const savedExhibitorProjs = localStorage.getItem('project_submissions');
      if (savedExhibitorProjs) {
         try {
           const parsed = JSON.parse(savedExhibitorProjs);
           const found = localProjects.find(p => p.id === id);
           if (found) {
             const updatedExhibitor = parsed.map((item: any) => item.title === found.fileTitle ? { ...item, status: 'Aprovado' } : item);
             localStorage.setItem('project_submissions', JSON.stringify(updatedExhibitor));
           }
         } catch(e) {}
      }
    };

    const handleReject = (id: string) => {
      const updated = localProjects.map(p => p.id === id ? { ...p, status: 'Reprovado' } : p);
      setLocalProjects(updated);
      localStorage.setItem('provider_projects_eval', JSON.stringify(updated));

      // Also update exhibitor portal projects
      const savedExhibitorProjs = localStorage.getItem('project_submissions');
      if (savedExhibitorProjs) {
         try {
           const parsed = JSON.parse(savedExhibitorProjs);
           const found = localProjects.find(p => p.id === id);
           if (found) {
             const updatedExhibitor = parsed.map((item: any) => item.title === found.fileTitle ? { ...item, status: 'Reprovado' } : item);
             localStorage.setItem('project_submissions', JSON.stringify(updatedExhibitor));
           }
         } catch(e) {}
      }
    };

    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Avaliação de Projetos</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">Gerencie e avalie os projetos técnicos enviados pelas Montadoras Credenciadas.</p>
          </div>
        </div>

        <div className="space-y-4">
          {localProjects.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-all">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-slate-100 text-slate-600 px-3 py-0.5 rounded-full text-xs font-bold">{p.exhibitor} (Estande {p.stand})</span>
                  <span className="bg-blue-50 text-blue-600 px-3 py-0.5 rounded-full text-xs font-bold">Montadora: {p.contractor}</span>
                </div>
                <h3 className="font-extrabold text-slate-800 text-base">{p.fileTitle}</h3>
                <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                  <span>Arquivo: <strong className="text-slate-600 font-extrabold">{p.fileName}</strong> ({p.size})</span>
                  <span>• Enviado em: {p.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 self-end md:self-center">
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                  p.status === 'Aprovado' ? "bg-emerald-50 text-emerald-600" :
                  p.status === 'Aguardando Aprovação' ? "bg-amber-50 text-amber-600" :
                  "bg-red-50 text-red-600"
                )}>
                  {p.status}
                </span>

                {p.status === 'Aguardando Aprovação' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(p.id)}
                      className="p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl transition-all shadow-sm"
                      title="Aprovar Projeto"
                    >
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    </button>
                    <button
                      onClick={() => handleReject(p.id)}
                      className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all shadow-sm"
                      title="Reprovar Projeto"
                    >
                      <X className="w-5 h-5 stroke-[2.5]" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full relative">
      {/* Submenu de navegação de prestadores */}
      <div className="bg-white border-b border-slate-100 px-8 py-3 flex items-center gap-6 relative">
        <button
          onClick={() => setView('list')}
          className={cn(
            "text-sm font-bold pb-2 border-b-2 transition-all cursor-pointer",
            view === 'list' || view === 'create' ? "text-slate-950 border-slate-950" : "text-slate-400 border-transparent hover:text-slate-600"
          )}
        >
          Lista de Prestadores
        </button>

        <button
          onClick={() => setView('projects')}
          className={cn(
            "text-sm font-bold pb-2 border-b-2 transition-all cursor-pointer flex items-center gap-1.5",
            view === 'projects' ? "text-slate-950 border-slate-950" : "text-slate-400 border-transparent hover:text-slate-600"
          )}
        >
          Projetos <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-black">2</span>
        </button>
      </div>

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
      {view === 'projects' ? renderProjects() : view === 'list' ? renderList() : renderCreate()}
    </div>
  );
};
