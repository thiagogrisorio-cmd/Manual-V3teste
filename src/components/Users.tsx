import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Shield, CheckCircle2, ChevronLeft, Check } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface User {
  id: string;
  name: string;
  cpf: string;
  email: string;
  whatsapp: string;
  tag: string;
  active: boolean;
  permissions?: any;
}

export const Users: React.FC = () => {
  const [view, setView] = useState<'list' | 'create' | 'permissions'>('list');
  const [isFinished, setIsFinished] = useState(false);
  const [users, setUsers] = useState<User[]>([
    { id: '1', name: 'Thiago Lima', cpf: '000.000.000-00', email: 'thiago@example.com', whatsapp: '11999999999', tag: 'Tech House', active: true },
    { id: '2', name: 'Thiago Grisorio', cpf: '111.111.111-11', email: 'grisorio@example.com', whatsapp: '11888888888', tag: 'Cliente', active: true }
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState<'Nome' | 'E-mail'>('Nome');
  const [statusFilter, setStatusFilter] = useState<'Ativado' | 'Desativado'>('Ativado');
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    email: '',
    whatsapp: '',
    tag: 'Cliente'
  });
  const [permissions, setPermissions] = useState({
    dashboard: false,
    buscarEmpresas: false,
    criarEmpresas: false,
    editarEmpresas: false,
    acessarEmpresasUsuario: false,
    buscarManuais: false,
    criarManuais: false,
    editarManuais: false,
    acessarManuaisExpositor: false,
    buscarPagamentos: false,
    criarPagamentos: false,
    editarPagamentos: false,
    buscarRelatorios: false,
    criarRelatorios: false,
    editarRelatorios: false,
    exportarRelatorios: false,
    buscarUsuarios: false,
    criarUsuarios: false,
    editarUsuarios: false,
  });

  const handleCreate = () => {
    setEditingId(null);
    setFormData({
      name: '',
      cpf: '',
      email: '',
      whatsapp: '',
      tag: 'Cliente'
    });
    setPermissions(Object.keys(permissions).reduce((acc, key) => ({ ...acc, [key]: false }), {} as any));
    setView('create');
  };

  const handleEdit = (user: User) => {
    setEditingId(user.id);
    setFormData({
      name: user.name,
      cpf: user.cpf,
      email: user.email,
      whatsapp: user.whatsapp,
      tag: user.tag
    });
    if (user.permissions) {
      setPermissions(user.permissions);
    } else {
      setPermissions(Object.keys(permissions).reduce((acc, key) => ({ ...acc, [key]: false }), {} as any));
    }
    setView('create');
  };

  const handleSave = () => {
    if (editingId) {
      setUsers(prev => prev.map(u => u.id === editingId ? { ...u, ...formData, permissions } : u));
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        active: true,
        permissions
      };
      setUsers(prev => [...prev, newUser]);
    }
    setIsFinished(true);
    setTimeout(() => {
      setIsFinished(false);
      setView('list');
    }, 2500);
  };

  const handleToggleActive = (id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u));
  };

  const handleDelete = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAll = () => {
    const anyDisabled = Object.values(permissions).some(v => !v);
    const newValue = anyDisabled;
    const newPermissions = Object.keys(permissions).reduce((acc, key) => {
      acc[key as keyof typeof permissions] = newValue;
      return acc;
    }, {} as typeof permissions);
    setPermissions(newPermissions);
  };

  const PermissionToggle = ({ label, enabled, onToggle }: { label: string, enabled: boolean, onToggle: () => void }) => (
    <div className="flex items-center gap-3">
      <div 
        onClick={onToggle}
        className={cn(
          "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
          enabled ? "bg-emerald-500" : "bg-slate-200 dark:bg-zinc-700"
        )}
      >
        <div className={cn(
          "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
          enabled ? "right-1" : "left-1"
        )} />
      </div>
      <span className="text-sm font-medium text-slate-600 dark:text-zinc-300">{label}</span>
    </div>
  );

  const renderList = () => {
    const filteredUsers = users.filter(user => {
      const matchesSearch = searchType === 'Nome' 
        ? String(user.name || '').toLowerCase().includes(searchTerm.toLowerCase())
        : String(user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'Ativado' ? user.active : !user.active;
      return matchesSearch && matchesStatus;
    });

    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Usuários</h1>
          <button 
            onClick={handleCreate}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Criar
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">Buscar por {searchType}</p>
          <div className="flex gap-4">
            <select 
              value={searchType}
              onChange={(e) => setSearchType(e.target.value as 'Nome' | 'E-mail')}
              className="bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm font-medium text-slate-600 dark:text-zinc-300 cursor-pointer min-w-[140px]"
            >
              <option value="Nome" className="dark:bg-zinc-950">Nome</option>
              <option value="E-mail" className="dark:bg-zinc-950">E-mail</option>
            </select>
            <div className="relative flex-1">
              <input 
                type="text" 
                placeholder={`Buscar por ${searchType.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Ativado' | 'Desativado')}
            className="bg-transparent text-sm font-medium text-slate-600 dark:text-zinc-400 outline-none cursor-pointer"
          >
            <option value="Ativado" className="dark:bg-zinc-950">Ativado</option>
            <option value="Desativado" className="dark:bg-zinc-950">Desativado</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredUsers.map((user) => (
            <div key={user.id} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center justify-between transition-all duration-300">
              <div className="flex items-center gap-4">
                <div 
                  onClick={() => handleToggleActive(user.id)}
                  className={cn(
                    "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                    user.active ? "bg-emerald-500" : "bg-slate-200 dark:bg-zinc-700"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                    user.active ? "right-1" : "left-1"
                  )} />
                </div>
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-800 dark:text-white">{user.name}</span>
                  <span className="text-xs text-slate-400 dark:text-zinc-500">{user.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-md",
                  user.tag === 'Tech House' ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" : "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                )}>
                  {user.tag}
                </span>
                <div className="flex items-center gap-1 border-l border-slate-100 dark:border-zinc-800/60 pl-3 ml-2">
                  <button 
                    onClick={() => handleEdit(user)}
                    className="p-2 text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 transition-colors"
                    title="Editar Usuário"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(user.id)}
                    className="p-2 text-slate-400 dark:text-zinc-500 hover:text-rose-600 transition-colors"
                    title="Excluir Usuário"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredUsers.length === 0 && (
            <div className="text-center py-12 bg-slate-50 dark:bg-zinc-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800/40">
              <p className="text-slate-500 dark:text-zinc-400">Nenhum usuário encontrado com os filtros selecionados.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCreate = () => (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setView('list')}
          className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-slate-600 dark:text-zinc-400" />
        </button>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          {editingId ? 'Editar Usuário' : 'Dados Usuário'}
        </h1>
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Nome completo</label>
          <input 
            type="text" 
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">CPF</label>
          <input 
            type="text" 
            value={formData.cpf}
            onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
            className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Email</label>
          <input 
            type="email" 
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="Informe o e-mail" 
            className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Whatsapp</label>
          <input 
            type="text" 
            value={formData.whatsapp}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
            placeholder="Informe o número de whatsapp com DDD" 
            className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" 
          />
        </div>
        <button 
          onClick={() => setView('permissions')}
          className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-xl font-bold transition-colors shadow-sm"
        >
          Avançar
        </button>
      </div>
    </div>
  );

  const renderPermissions = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-12">
      <div className="flex justify-between items-start">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView('create')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-slate-600 dark:text-zinc-400" />
            </button>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Permissões Usuário</h1>
          </div>
          <p className="text-xl font-medium text-slate-600 dark:text-zinc-400 ml-12">
            {formData.name || 'Novo Usuário'}
          </p>
        </div>
        <button 
          onClick={toggleAll}
          className="flex items-center gap-3 text-slate-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors font-medium"
        >
          <div className="w-8 h-8 rounded-full border-2 border-slate-200 dark:border-zinc-800/60 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          Habilitar todos
        </button>
      </div>
      
      <div className="space-y-12 ml-12">
        {/* Dashboard */}
        <div className="grid grid-cols-4 gap-8">
          <PermissionToggle 
            label="Dashboard" 
            enabled={permissions.dashboard} 
            onToggle={() => togglePermission('dashboard')} 
          />
        </div>

        {/* Empresas */}
        <div className="grid grid-cols-4 gap-8">
          <PermissionToggle 
            label="Buscar Empresas" 
            enabled={permissions.buscarEmpresas} 
            onToggle={() => togglePermission('buscarEmpresas')} 
          />
          <PermissionToggle 
            label="Criar Empresas" 
            enabled={permissions.criarEmpresas} 
            onToggle={() => togglePermission('criarEmpresas')} 
          />
          <PermissionToggle 
            label="Editar Empresas" 
            enabled={permissions.editarEmpresas} 
            onToggle={() => togglePermission('editarEmpresas')} 
          />
          <PermissionToggle 
            label="Acessar Empresas como usuário" 
            enabled={permissions.acessarEmpresasUsuario} 
            onToggle={() => togglePermission('acessarEmpresasUsuario')} 
          />
        </div>

        {/* Manuais */}
        <div className="grid grid-cols-4 gap-8">
          <PermissionToggle 
            label="Buscar Manuais" 
            enabled={permissions.buscarManuais} 
            onToggle={() => togglePermission('buscarManuais')} 
          />
          <PermissionToggle 
            label="Criar Manuais" 
            enabled={permissions.criarManuais} 
            onToggle={() => togglePermission('criarManuais')} 
          />
          <PermissionToggle 
            label="Editar Manuais" 
            enabled={permissions.editarManuais} 
            onToggle={() => togglePermission('editarManuais')} 
          />
          <PermissionToggle 
            label="Acessar Manuais como expositor" 
            enabled={permissions.acessarManuaisExpositor} 
            onToggle={() => togglePermission('acessarManuaisExpositor')} 
          />
        </div>

        {/* Formas de Pagamento */}
        <div className="grid grid-cols-4 gap-8">
          <PermissionToggle 
            label="Buscar Formas de Pagamento" 
            enabled={permissions.buscarPagamentos} 
            onToggle={() => togglePermission('buscarPagamentos')} 
          />
          <div className="col-span-1">
            <PermissionToggle 
              label="Criar Formas de Pagamento" 
              enabled={permissions.criarPagamentos} 
              onToggle={() => togglePermission('criarPagamentos')} 
            />
          </div>
          <PermissionToggle 
            label="Editar Formas de Pagamento" 
            enabled={permissions.editarPagamentos} 
            onToggle={() => togglePermission('editarPagamentos')} 
          />
        </div>

        {/* Relatórios */}
        <div className="grid grid-cols-4 gap-8">
          <PermissionToggle 
            label="Buscar Relatórios" 
            enabled={permissions.buscarRelatorios} 
            onToggle={() => togglePermission('buscarRelatorios')} 
          />
          <PermissionToggle 
            label="Criar Relatórios" 
            enabled={permissions.criarRelatorios} 
            onToggle={() => togglePermission('criarRelatorios')} 
          />
          <PermissionToggle 
            label="Editar Relatórios" 
            enabled={permissions.editarRelatorios} 
            onToggle={() => togglePermission('editarRelatorios')} 
          />
          <PermissionToggle 
            label="Exportar Relatórios" 
            enabled={permissions.exportarRelatorios} 
            onToggle={() => togglePermission('exportarRelatorios')} 
          />
        </div>

        {/* Usuários */}
        <div className="grid grid-cols-4 gap-8">
          <PermissionToggle 
            label="Buscar Usuários" 
            enabled={permissions.buscarUsuarios} 
            onToggle={() => togglePermission('buscarUsuarios')} 
          />
          <PermissionToggle 
            label="Criar Usuários" 
            enabled={permissions.criarUsuarios} 
            onToggle={() => togglePermission('criarUsuarios')} 
          />
          <PermissionToggle 
            label="Editar Usuários" 
            enabled={permissions.editarUsuarios} 
            onToggle={() => togglePermission('editarUsuarios')} 
          />
        </div>

        <div className="flex justify-end pt-12">
          <button 
            onClick={handleSave}
            className="bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 px-16 rounded-xl font-bold transition-colors shadow-sm"
          >
            Finalizar
          </button>
        </div>
      </div>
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
            className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-sm p-4"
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
      {view === 'list' && renderList()}
      {view === 'create' && renderCreate()}
      {view === 'permissions' && renderPermissions()}
    </div>
  );
};
