import React from 'react';
import { Users, Building2, BookOpen, CreditCard, TrendingUp, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const data = [
  { name: '01/01', value: 20 },
  { name: '01/01', value: 30 },
  { name: '01/01', value: 35 },
  { name: '01/01', value: 45 },
  { name: '01/01', value: 40 },
  { name: '01/01', value: 48 },
  { name: '01/01', value: 38 },
  { name: '01/01', value: 42 },
  { name: '01/01', value: 50 },
  { name: '01/01', value: 45 },
  { name: '01/01', value: 80 },
  { name: '01/01', value: 48 },
  { name: '01/01', value: 52 },
  { name: '01/01', value: 48 },
  { name: '01/01', value: 55 },
  { name: '01/01', value: 48 },
  { name: '01/01', value: 52 },
  { name: '01/01', value: 60 },
  { name: '01/01', value: 30 },
  { name: '01/01', value: 32 },
  { name: '01/01', value: 45 },
  { name: '01/01', value: 48 },
  { name: '01/01', value: 45 },
  { name: '01/01', value: 75 },
  { name: '01/01', value: 65 },
  { name: '01/01', value: 70 },
  { name: '01/01', value: 68 },
  { name: '01/01', value: 55 },
  { name: '01/01', value: 62 },
  { name: '01/01', value: 58 },
  { name: '01/01', value: 52 },
  { name: '01/01', value: 60 },
];

const StatCard = ({ title, value, change, isPositive, icon: Icon }: any) => (
  <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
    <div className="flex justify-between items-start mb-4">
      <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{title}</p>
    </div>
    <div className="flex items-baseline gap-2">
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
    </div>
    <div className={isPositive ? "text-emerald-500 flex items-center gap-1 text-xs mt-2 font-medium" : "text-rose-500 flex items-center gap-1 text-xs mt-2 font-medium"}>
      {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      <span>{change}</span>
    </div>
  </div>
);

interface DashboardProps {
  onCreateClient?: () => void;
  onCreateManual?: () => void;
  clientCount?: number;
  eventCount?: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ onCreateClient, onCreateManual, clientCount = 0, eventCount = 0 }) => {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-xl text-slate-600 dark:text-zinc-400">Visão geral da operação</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Quantidade de Clientes" value={clientCount} change="+3 novos" isPositive={true} />
        <StatCard title="Quantidade de Eventos" value={eventCount} change="+2 novos" isPositive={true} />
        <StatCard title="Expositores Cadastrados" value="120" change="5.2%" isPositive={true} />
        <StatCard title="Prestadores de Serviços" value="45" change="2.1%" isPositive={true} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
          <p className="text-sm font-medium text-slate-500 dark:text-zinc-400 mb-2">Total de Pedidos</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">2040</h3>
          <div className="text-emerald-500 flex items-center gap-1 text-xs mt-2 font-medium">
            <TrendingUp className="w-3 h-3" />
            <span>1.8%</span>
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
          <p className="text-sm font-medium text-slate-500 dark:text-zinc-400 mb-2">Pago</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">R$ 89.000</h3>
          <div className="text-rose-500 flex items-center gap-1 text-xs mt-2 font-medium">
            <TrendingDown className="w-3 h-3" />
            <span>4.3%</span>
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
          <p className="text-sm font-medium text-slate-500 dark:text-zinc-400 mb-2">Aguardando Pagamento</p>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-white">R$ 10.500</h3>
          <div className="text-rose-500 flex items-center gap-1 text-xs mt-2 font-medium">
            <TrendingDown className="w-3 h-3" />
            <span>4.3%</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-8 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm transition-all duration-300">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-8">Pedido: Evolução Período</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.15)" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorValue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="text-rose-500 dark:text-rose-400 space-y-1 text-sm font-medium">
        <p>Nesta área, o ideal é que a gente possa escolher e personalizar as métricas a serem exibidas</p>
        <p>Top 5 produtos / serviços mais vendidos</p>
        <p>Qtd de Credenciais geradas</p>
        <p>Valores por meio de pagamento</p>
        <p>Venda de conferências</p>
      </div>
    </div>
  );
};
