import React, { useState } from 'react';
import { Search, Plus, Edit2, FileText, CheckCircle2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const Payments: React.FC = () => {
  const [view, setView] = useState<'list' | 'create' | 'select' | 'splitCielo'>('list');

  const renderList = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Meios de Pagamento</h1>
        <button 
          onClick={() => setView('select')}
          className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Criar
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">Buscar</p>
        <div className="relative max-w-md">
          <input 
            type="text" 
            placeholder="Tech House"
            className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <select className="bg-transparent text-sm font-medium text-slate-600 dark:text-zinc-400 outline-none">
          <option className="dark:bg-zinc-950">Ativado</option>
          <option className="dark:bg-zinc-950">Desativado</option>
        </select>
      </div>

      <div className="space-y-4">
        {[
          { name: 'Pix - Conta Tech House', icon: Edit2 },
          { name: 'Boleto Santander - Tech House', icon: FileText },
          { name: 'Split Cielo', icon: Edit2 }
        ].map((method, i) => (
          <div key={i} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center justify-between transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
              <span className="font-semibold text-slate-800 dark:text-white">{method.name}</span>
            </div>
            <div className="flex items-center gap-3">
              {method.icon === FileText && (
                <button className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors">
                  <FileText className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={() => method.name === 'Split Cielo' && setView('splitCielo')}
                className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSelect = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Meios de Pagamento</h1>
      
      <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-12 rounded-3xl border border-slate-100 dark:border-zinc-800/60 shadow-sm space-y-12 transition-all">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center">Escolha um meio de pagamento</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            'Boleto', 'Pix', 'Cartão de Crédito',
            'Pag Seguro', 'Mercado Pago', 'PayPal', 'Split Cielo'
          ].map((item, i) => (
            <button 
              key={i}
              onClick={() => {
                if (item === 'Pix') setView('create');
                if (item === 'Split Cielo') setView('splitCielo');
              }}
              className="py-4 px-6 rounded-full border-2 border-slate-800 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 font-bold hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-all"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCreate = () => (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white text-center">Dados do Pix</h1>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">CNPJ</label>
          <input type="text" defaultValue="03.161.191/0001-61" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Razão Social</label>
          <input type="text" defaultValue="Tech House Soluções em Eventos LTDA" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Nome Fantasia</label>
          <input type="text" placeholder="Informe o nome fantasia da empresa" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Chave Pix</label>
          <input type="text" placeholder="Informe a chave pix da empresa" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
        </div>
        <button 
          onClick={() => setView('list')}
          className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-xl font-bold transition-colors shadow-sm"
        >
          Finalizar
        </button>
      </div>
    </div>
  );

  const renderSplitCielo = () => (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white text-center">Configuração Split Cielo</h1>
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Merchant ID</label>
          <input type="text" placeholder="Informe o Merchant ID" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Merchant Key</label>
          <input type="text" placeholder="Informe a Merchant Key" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Contas para Split</label>
          <div className="space-y-2">
            <input type="text" placeholder="Nome da conta" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
            <input type="text" placeholder="ID da conta Cielo" className="w-full bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white" />
            <button className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-4 rounded-lg font-medium transition-colors">Adicionar Conta</button>
          </div>
        </div>
        <button 
          onClick={() => setView('list')}
          className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-xl font-bold transition-colors shadow-sm"
        >
          Finalizar
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full">
      {view === 'list' && renderList()}
      {view === 'select' && renderSelect()}
      {view === 'create' && renderCreate()}
      {view === 'splitCielo' && renderSplitCielo()}
    </div>
  );
};
