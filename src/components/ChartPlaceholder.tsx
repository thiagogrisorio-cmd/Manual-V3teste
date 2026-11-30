import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// Specific mock data for each event metrics
const CHART_DATA_MAP: Record<string, any[]> = {
  tipos_credenciais: [
    { name: 'Expositor', value: 450, color: '#10b981' },
    { name: 'Visitante', value: 1200, color: '#3b82f6' },
    { name: 'Palestrante', value: 150, color: '#f59e0b' },
    { name: 'Staff', value: 180, color: '#ef4444' },
    { name: 'Imprensa', value: 80, color: '#8b5cf6' }
  ],
  cargos: [
    { name: 'Diretor', value: 240, color: '#0f172a' },
    { name: 'Gerente', value: 520, color: '#10b981' },
    { name: 'Analista', value: 680, color: '#3b82f6' },
    { name: 'Coordenador', value: 310, color: '#f59e0b' },
    { name: 'Consultor', value: 190, color: '#8b5cf6' }
  ],
  cidade: [
    { name: 'São Paulo', value: 850, color: '#10b981' },
    { name: 'Rio de Janeiro', value: 420, color: '#3b82f6' },
    { name: 'Belo Horizonte', value: 310, color: '#f59e0b' },
    { name: 'Curitiba', value: 220, color: '#ef4444' },
    { name: 'Porto Alegre', value: 180, color: '#8b5cf6' }
  ],
  uf: [
    { name: 'SP', value: 950, color: '#10b981' },
    { name: 'RJ', value: 460, color: '#3b82f6' },
    { name: 'MG', value: 330, color: '#f59e0b' },
    { name: 'PR', value: 240, color: '#ef4444' },
    { name: 'RS', value: 190, color: '#8b5cf6' }
  ],
  pais: [
    { name: 'Brasil', value: 1850, color: '#10b981' },
    { name: 'EUA', value: 120, color: '#3b82f6' },
    { name: 'Argentina', value: 80, color: '#f59e0b' },
    { name: 'Portugal', value: 45, color: '#ef4444' },
    { name: 'Alemanha', value: 35, color: '#8b5cf6' }
  ],
  evolucao_semanal: [
    { name: 'Sem 1', value: 120, target: 100 },
    { name: 'Sem 2', value: 280, target: 200 },
    { name: 'Sem 3', value: 450, target: 350 },
    { name: 'Sem 4', value: 690, target: 500 },
    { name: 'Sem 5', value: 980, target: 800 },
    { name: 'Sem 6', value: 1350, target: 1100 }
  ],
  evolucao_diaria: [
    { name: 'Seg', value: 45, target: 40 },
    { name: 'Ter', value: 80, target: 50 },
    { name: 'Qua', value: 120, target: 60 },
    { name: 'Qui', value: 95, target: 70 },
    { name: 'Sex', value: 160, target: 80 },
    { name: 'Sáb', value: 40, target: 30 },
    { name: 'Dom', value: 25, target: 20 }
  ],
  digitais_visualizadas: [
    { name: 'Semana 1', value: 300, color: '#10b981' },
    { name: 'Semana 2', value: 650, color: '#3b82f6' },
    { name: 'Semana 3', value: 920, color: '#f59e0b' },
    { name: 'Semana 4', value: 1400, color: '#ef4444' }
  ],
  impressas_local: [
    { name: 'Dia 1', value: 150, color: '#10b981' },
    { name: 'Dia 2', value: 380, color: '#3b82f6' },
    { name: 'Dia 3', value: 520, color: '#f59e0b' }
  ],
  meta_financeira: [
    { name: 'Alcançado', value: 89000, color: '#10b981' },
    { name: 'Restante', value: 31000, color: '#e2e8f0' }
  ],
  valores_manual: [
    { name: 'Lote 1', value: 35000, color: '#10b981' },
    { name: 'Lote 2', value: 48000, color: '#3b82f6' },
    { name: 'Lote 3', value: 6000, color: '#f59e0b' }
  ]
};

const DEFAULT_DATA = [
  { name: 'Jan', value: 400, target: 300 },
  { name: 'Fev', value: 300, target: 350 },
  { name: 'Mar', value: 600, target: 400 },
  { name: 'Abr', value: 800, target: 600 },
  { name: 'Mai', value: 500, target: 550 },
  { name: 'Jun', value: 900, target: 700 }
];

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#0f172a'];

interface ChartPlaceholderProps {
  chartId: string;
  chartType?: 'bar' | 'area' | 'line' | 'pie';
  eventId?: string;
}

export const ChartPlaceholder: React.FC<ChartPlaceholderProps> = ({ chartId, chartType = 'bar', eventId }) => {
  const exhibitors = useMemo(() => {
    if (!eventId) return [];
    try {
      return JSON.parse(localStorage.getItem(`event-exhibitors-${eventId}`) || '[]');
    } catch (e) {
      return [];
    }
  }, [eventId]);

  const hasData = exhibitors.length > 0;

  const rawData = useMemo(() => {
    if (!hasData) {
      const originalData = CHART_DATA_MAP[chartId] || DEFAULT_DATA;
      return originalData.map((item: any) => {
        const newItem = { ...item };
        if (newItem.value !== undefined) newItem.value = 0;
        if (newItem.target !== undefined) newItem.target = 0;
        return newItem;
      });
    }

    if (chartId === 'cidade') {
      const cityCounts: Record<string, number> = {};
      exhibitors.forEach((ex: any) => {
        const city = ex.city || 'Desconhecido';
        cityCounts[city] = (cityCounts[city] || 0) + 1;
      });
      const data = Object.entries(cityCounts).map(([name, value], index) => ({
        name,
        value,
        color: COLORS[index % COLORS.length]
      })).sort((a, b) => b.value - a.value).slice(0, 5);
      return data.length > 0 ? data : [{ name: 'Nenhuma', value: 0, color: '#94a3b8' }];
    }

    if (chartId === 'uf') {
      const stateCounts: Record<string, number> = {};
      exhibitors.forEach((ex: any) => {
        const state = ex.state || ex.uf || 'Desconhecido';
        stateCounts[state] = (stateCounts[state] || 0) + 1;
      });
      const data = Object.entries(stateCounts).map(([name, value], index) => ({
        name,
        value,
        color: COLORS[index % COLORS.length]
      })).sort((a, b) => b.value - a.value).slice(0, 5);
      return data.length > 0 ? data : [{ name: 'Nenhuma', value: 0, color: '#94a3b8' }];
    }

    if (chartId === 'pais') {
      const countryCounts: Record<string, number> = {};
      exhibitors.forEach((ex: any) => {
        const country = ex.country || 'Brasil';
        countryCounts[country] = (countryCounts[country] || 0) + 1;
      });
      const data = Object.entries(countryCounts).map(([name, value], index) => ({
        name,
        value,
        color: COLORS[index % COLORS.length]
      })).sort((a, b) => b.value - a.value).slice(0, 5);
      return data.length > 0 ? data : [{ name: 'Nenhuma', value: 0, color: '#94a3b8' }];
    }

    if (chartId === 'meta_financeira') {
      let totalEarnings = 0;
      exhibitors.forEach((ex: any) => {
        if (!ex) return;
        (ex.contracts || []).forEach((contract: any) => {
          if (contract.billing && contract.billing.amount) {
            const amt = parseFloat(String(contract.billing.amount).replace(/[^\d.-]/g, '')) || 0;
            if (contract.billing.status === 'Pago' || contract.billing.status === 'Paid' || contract.billing.status === 'PAGO') {
              totalEarnings += amt;
            }
          }
        });
      });
      const target = 120000;
      const remaining = Math.max(0, target - totalEarnings);
      return [
        { name: 'Alcançado', value: totalEarnings, color: '#10b981' },
        { name: 'Restante', value: remaining, color: '#e2e8f0' }
      ];
    }

    if (chartId === 'valores_manual') {
      let totalValue = 0;
      exhibitors.forEach((ex: any) => {
        (ex.contracts || []).forEach((contract: any) => {
          if (contract.billing && contract.billing.amount) {
            const amt = parseFloat(String(contract.billing.amount).replace(/[^\d.-]/g, '')) || 0;
            totalValue += amt;
          }
        });
      });
      return [
        { name: 'Valor em Contratos', value: totalValue, color: '#10b981' },
        { name: 'Outros Serviços', value: totalValue * 0.15, color: '#3b82f6' },
        { name: 'Adicionais', value: totalValue * 0.05, color: '#f59e0b' }
      ];
    }

    return CHART_DATA_MAP[chartId] || DEFAULT_DATA;
  }, [chartId, exhibitors, hasData]);

  // Render different chart styles based on the user's choice in "Gerenciar Dashboard"
  if (chartType === 'area') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rawData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`colorGrad-${chartId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id={`colorGradTarget-${chartId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: 'none',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#10b981"
            strokeWidth={3}
            fillOpacity={1}
            fill={`url(#colorGrad-${chartId})`}
            name="Realizado"
          />
          {rawData[0]?.target !== undefined && (
            <Area
              type="monotone"
              dataKey="target"
              stroke="#3b82f6"
              strokeWidth={2}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill={`url(#colorGradTarget-${chartId})`}
              name="Meta"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'line') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rawData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: 'none',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', marginTop: '10px' }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
            activeDot={{ r: 6 }}
            name="Valor Atual"
          />
          {rawData[0]?.target !== undefined && (
            <Line
              type="monotone"
              dataKey="target"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Projeção"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'pie') {
    const isMeta = chartId === 'meta_financeira';
    return (
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 w-full h-full p-2">
        <div className="relative w-[180px] h-[180px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rawData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {rawData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-black text-slate-800 tracking-tight">
              {isMeta ? (hasData ? '74%' : '0%') : (hasData ? '45%' : '0%')}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {isMeta ? 'Meta' : 'Concluído'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 max-w-[200px] w-full">
          {rawData.slice(0, 5).map((entry: any, index: number) => {
            const sum = rawData.reduce((acc: number, cur: any) => acc + cur.value, 0);
            const percentage = sum > 0 ? Math.round((entry.value / sum) * 100) : 0;
            return (
              <div key={entry.name} className="flex items-center justify-between text-xs font-bold text-slate-600">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: entry.color || COLORS[index % COLORS.length] }}
                  />
                  <span className="truncate max-w-[120px]">{entry.name}</span>
                </div>
                <span className="text-slate-400 text-[11px] font-black">{percentage}%</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Fallback to 'bar' style
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rawData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: 'none',
            borderRadius: '12px',
            color: '#fff',
            fontSize: '12px',
            fontWeight: 'bold',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
          }}
          cursor={{ fill: '#f8fafc' }}
        />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Registros">
          {rawData.map((entry: any, index: number) => (
            <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};
