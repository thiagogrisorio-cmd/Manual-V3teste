import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Users, BarChart3, Settings, LayoutGrid, Save, X, Plus, Eye, EyeOff, GripVertical, Sparkles, ArrowRight, CreditCard, ClipboardList, Briefcase, Star, TrendingUp, TrendingDown, Download } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { ChartPlaceholder } from './ChartPlaceholder';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Helper functions to convert oklch colors to standard RGB to prevent html2canvas parsing errors
function oklchToRgb(oklchStr: string): string {
  const clean = oklchStr.replace(/oklch\((.*)\)/i, '$1').trim();
  const parts = clean.split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return oklchStr;

  const lPart = parts[0];
  const cPart = parts[1];
  const hPart = parts[2];
  const aPart = parts[3];

  let L = 0;
  if (lPart.endsWith('%')) {
    L = parseFloat(lPart) / 100;
  } else {
    L = parseFloat(lPart);
  }

  let C = parseFloat(cPart);

  let H = 0;
  if (hPart.endsWith('deg')) {
    H = parseFloat(hPart);
  } else if (hPart.endsWith('rad')) {
    H = (parseFloat(hPart) * 180) / Math.PI;
  } else if (hPart.endsWith('turn')) {
    H = parseFloat(hPart) * 360;
  } else {
    H = parseFloat(hPart);
  }

  let A = 1;
  if (aPart) {
    if (aPart.endsWith('%')) {
      A = parseFloat(aPart) / 100;
    } else {
      A = parseFloat(aPart);
    }
  }

  // Convert OKLCH to OKLAB
  const hRad = (H * Math.PI) / 180;
  const oklabA = C * Math.cos(hRad);
  const oklabB = C * Math.sin(hRad);

  // OKLAB to LMS
  const l_ = L + 0.3963377774 * oklabA + 0.2158037573 * oklabB;
  const m_ = L - 0.1055613458 * oklabA - 0.0638541728 * oklabB;
  const s_ = L - 0.0894841775 * oklabA - 1.2914855480 * oklabB;

  // LMS to Linear
  const l = Math.pow(Math.max(0, l_), 3);
  const m = Math.pow(Math.max(0, m_), 3);
  const s = Math.pow(Math.max(0, s_), 3);

  // Linear LMS to Linear sRGB
  const rLinear = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLinear = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLinear = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  // Linear sRGB to sRGB
  const toSRGB = (c: number) => {
    if (c <= 0.0031308) {
      return 12.92 * c;
    } else {
      return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    }
  };

  const finalR = Math.round(Math.min(255, Math.max(0, toSRGB(rLinear) * 255)));
  const finalG = Math.round(Math.min(255, Math.max(0, toSRGB(gLinear) * 255)));
  const finalB = Math.round(Math.min(255, Math.max(0, toSRGB(bLinear) * 255)));

  if (A === 1) {
    return `rgb(${finalR}, ${finalG}, ${finalB})`;
  } else {
    return `rgba(${finalR}, ${finalG}, ${finalB}, ${A})`;
  }
}

function replaceOklchInString(str: string): string {
  if (!str || typeof str !== 'string' || !str.includes('oklch')) return str;
  return str.replace(/oklch\([^)]+\)/gi, (match) => {
    try {
      return oklchToRgb(match);
    } catch (e) {
      return match;
    }
  });
}

function convertOklchStylesInClonedDoc(clonedDoc: Document) {
  const elements = clonedDoc.getElementsByTagName('*');
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i] as HTMLElement;
    if (!el.style) continue;

    const win = clonedDoc.defaultView || window;
    try {
      const computed = win.getComputedStyle(el);
      const colorProps = [
        'color',
        'background-color',
        'background',
        'border-color',
        'border-top-color',
        'border-right-color',
        'border-bottom-color',
        'border-left-color',
        'fill',
        'stroke'
      ];

      colorProps.forEach(prop => {
        try {
          const val = computed.getPropertyValue(prop);
          if (val && typeof val === 'string' && val.includes('oklch')) {
            const converted = replaceOklchInString(val);
            el.style.setProperty(prop, converted);
          }
        } catch (e) {
          // ignore
        }
      });
    } catch (e) {
      // ignore
    }
  }
}
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface EventDashboardProps {
  event: any;
  user: any;
  onStartConfig: () => void;
}

const AVAILABLE_CHARTS = [
  { id: 'tipos_credenciais', title: 'Tipos de Credenciais' },
  { id: 'cargos', title: 'Cargos' },
  { id: 'cidade', title: 'Cidade' },
  { id: 'uf', title: 'UF' },
  { id: 'pais', title: 'País' },
  { id: 'evolucao_semanal', title: 'Evolução Semanal de Cadastros' },
  { id: 'evolucao_diaria', title: 'Evolução Diária de Cadastros' },
  { id: 'digitais_visualizadas', title: 'Credenciais Digitais Visualizadas' },
  { id: 'impressas_local', title: 'Credenciais Impressas no Local' },
  { id: 'meta_financeira', title: 'Meta Financeira' },
  { id: 'valores_manual', title: 'Valores do Manual' },
];

interface SortableItemProps {
  id: string;
  chart: typeof AVAILABLE_CHARTS[0];
  isHidden: boolean;
  width: 'half' | 'full';
  chartType: 'bar' | 'area' | 'line' | 'pie';
  onToggleVisibility: (id: string) => void;
  onToggleWidth: (id: string) => void;
  onChangeChartType: (id: string, type: 'bar' | 'area' | 'line' | 'pie') => void;
}

const SortableItem: React.FC<SortableItemProps> = ({ id, chart, isHidden, width, chartType, onToggleVisibility, onToggleWidth, onChangeChartType }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border transition-all",
        isHidden 
          ? "bg-slate-50 border-slate-200 text-slate-400"
          : "bg-white border-slate-100 text-slate-700 shadow-sm",
        isDragging && "opacity-50 scale-[1.02] shadow-xl border-emerald-200"
      )}
    >
      <div className="flex items-center gap-2 flex-1">
        <div 
          {...attributes} 
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-2 hover:bg-slate-100 rounded-lg text-slate-400 shrink-0"
        >
          <GripVertical size={20} />
        </div>
        <div className="font-extrabold text-sm text-slate-800">{chart.title}</div>
      </div>
      
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 rounded-xl px-2.5 py-1">
          <span className="text-[9px] font-black uppercase text-slate-400">Estilo:</span>
          <select
            value={chartType}
            onChange={(e) => onChangeChartType(id, e.target.value as any)}
            className="bg-transparent border-none text-xs font-bold text-slate-700 outline-none cursor-pointer py-0.5 pr-1"
          >
            <option value="bar">Barra</option>
            <option value="area">Área</option>
            <option value="line">Linha</option>
            <option value="pie">Rosca</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => onToggleWidth(id)}
          className={cn(
            "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border",
            width === 'full' 
              ? "bg-emerald-600 border-emerald-600 text-white" 
              : "bg-white border-slate-200 text-slate-500 hover:border-emerald-200"
          )}
        >
          {width === 'full' ? 'Largura Total' : 'Meia Largura'}
        </button>
        
        <button
          type="button"
          onClick={() => onToggleVisibility(id)}
          className={cn(
            "p-2 rounded-xl transition-colors",
            isHidden ? "text-slate-300 hover:text-slate-500" : "text-emerald-500 hover:bg-emerald-50"
          )}
        >
          {isHidden ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>
  );
};

export const EventDashboard: React.FC<EventDashboardProps> = ({ event, user, onStartConfig }) => {
  const [isManagingVisibility, setIsManagingVisibility] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  
  const visibilityStorageKey = `event-hidden-charts-${event.id}`;
  const orderStorageKey = `event-chart-order-${event.id}`;
  const widthStorageKey = `event-chart-widths-${event.id}`;
  const welcomeStorageKey = `event-welcome-shown-${event.id}`;

  useEffect(() => {
    const welcomeShown = localStorage.getItem(welcomeStorageKey);
    if (!welcomeShown) {
      setShowWelcome(true);
    }
  }, [welcomeStorageKey]);

  const handleDismissWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem(welcomeStorageKey, 'true');
  };
  
  const [hiddenCharts, setHiddenCharts] = useState<string[]>(() => {
    const saved = localStorage.getItem(visibilityStorageKey);
    return saved ? JSON.parse(saved) : [];
  });

  const [chartOrder, setChartOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem(orderStorageKey);
    if (saved) return JSON.parse(saved);
    return AVAILABLE_CHARTS.map(c => c.id);
  });

  const [chartWidths, setChartWidths] = useState<Record<string, 'half' | 'full'>>(() => {
    const saved = localStorage.getItem(widthStorageKey);
    return saved ? JSON.parse(saved) : {};
  });

  const typeStorageKey = `event-chart-types-${event.id}`;
  const [chartTypes, setChartTypes] = useState<Record<string, 'bar' | 'area' | 'line' | 'pie'>>(() => {
    const saved = localStorage.getItem(typeStorageKey);
    if (saved) return JSON.parse(saved);
    // Preset some gorgeous dynamic defaults so charts display instantly with visual variety!
    return {
      tipos_credenciais: 'pie',
      cargos: 'bar',
      cidade: 'bar',
      uf: 'bar',
      pais: 'bar',
      evolucao_semanal: 'area',
      evolucao_diaria: 'line',
      digitais_visualizadas: 'area',
      impressas_local: 'bar',
      meta_financeira: 'pie',
      valores_manual: 'area'
    };
  });

  const changeChartType = (chartId: string, type: 'bar' | 'area' | 'line' | 'pie') => {
    const newTypes = { ...chartTypes, [chartId]: type };
    setChartTypes(newTypes);
    localStorage.setItem(typeStorageKey, JSON.stringify(newTypes));
  };

  const stats = useMemo(() => {
    const exhibitors = JSON.parse(localStorage.getItem(`event-exhibitors-${event.id}`) || '[]');
    const hasData = exhibitors.length > 0;
    
    const exhibitorsCount = hasData ? exhibitors.length : 0;
    
    const providers = JSON.parse(localStorage.getItem('workspaceProviders') || '[]');
    const providersCount = hasData ? providers.length : 0;
    
    let totalEarnings = 0;
    if (hasData) {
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
    }

    const credentialsCount = hasData ? (exhibitorsCount * 12 + 45) : 0;
    const rating = hasData ? 8.5 : 0;

    return {
      hasData,
      exhibitorsCount,
      providersCount,
      totalEarnings,
      credentialsCount,
      rating
    };
  }, [event.id]);

  const exportChartToPdf = async (chartId: string, chartTitle: string) => {
    const element = document.getElementById(`chart-container-${chartId}`);
    if (!element) return;

    try {
      const headerActions = element.querySelector('.header-actions') as HTMLElement;
      if (headerActions) headerActions.style.visibility = 'hidden';

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          convertOklchStylesInClonedDoc(clonedDoc);
        }
      });

      if (headerActions) headerActions.style.visibility = 'visible';

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = 297;
      const pdfHeight = 210;
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgWidth / imgHeight;
      
      let width = pdfWidth - 30; // 15mm margins
      let height = width / ratio;
      
      if (height > pdfHeight - 40) {
        height = pdfHeight - 40;
        width = height * ratio;
      }
      
      const x = (pdfWidth - width) / 2;
      const y = 30 + (pdfHeight - 30 - height) / 2;

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.setTextColor(15, 23, 42);
      pdf.text(chartTitle.toUpperCase(), 15, 15);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(148, 163, 184);
      pdf.text(`Evento: ${event.title}  |  Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 15, 21);
      
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.5);
      pdf.line(15, 24, pdfWidth - 15, 24);

      pdf.addImage(imgData, 'PNG', x, y, width, height);
      pdf.save(`grafico-${chartId}-${event.id}.pdf`);
    } catch (error) {
      console.error('Error exporting chart to PDF:', error);
    }
  };

  const exportFullDashboardToPdf = async () => {
    if (visibleCharts.length === 0) return;
    
    try {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = 297;
      const pdfHeight = 210;

      // Cover Page
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');
      
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(26);
      pdf.setTextColor(255, 255, 255);
      pdf.text(`DASHBOARD COMPLETO DO EVENTO`, pdfWidth / 2, pdfHeight / 2 - 25, { align: 'center' });
      
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(16);
      pdf.setTextColor(16, 185, 129);
      pdf.text(event.title.toUpperCase(), pdfWidth / 2, pdfHeight / 2 - 5, { align: 'center' });
      
      pdf.setDrawColor(51, 65, 85);
      pdf.setLineWidth(0.5);
      pdf.line(40, pdfHeight / 2 + 5, pdfWidth - 40, pdfHeight / 2 + 5);

      pdf.setFontSize(11);
      pdf.setTextColor(148, 163, 184);
      pdf.text(`Faturamento: R$ ${stats.totalEarnings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, pdfWidth / 2, pdfHeight / 2 + 18, { align: 'center' });
      pdf.text(`Expositores Ativos: ${stats.exhibitorsCount}   |   Prestadores: ${stats.providersCount}   |   Credenciais Emitidas: ${stats.credentialsCount}`, pdfWidth / 2, pdfHeight / 2 + 28, { align: 'center' });
      
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Documento gerado automaticamente em ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`, pdfWidth / 2, pdfHeight - 20, { align: 'center' });

      for (let i = 0; i < visibleCharts.length; i++) {
        const chart = visibleCharts[i];
        const element = document.getElementById(`chart-container-${chart.id}`);
        if (!element) continue;

        const headerActions = element.querySelector('.header-actions') as HTMLElement;
        if (headerActions) headerActions.style.visibility = 'hidden';

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          onclone: (clonedDoc) => {
            convertOklchStylesInClonedDoc(clonedDoc);
          }
        });

        if (headerActions) headerActions.style.visibility = 'visible';

        const imgData = canvas.toDataURL('image/png');
        
        pdf.addPage();
        
        // Header
        pdf.setFillColor(248, 250, 252); 
        pdf.rect(0, 0, pdfWidth, 25, 'F');
        
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(15, 23, 42);
        pdf.text(`${chart.title.toUpperCase()}`, 15, 15);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text(`Evento: ${event.title}  |  Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 15, 21);
        
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.5);
        pdf.line(15, 24, pdfWidth - 15, 24);

        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;
        
        let width = pdfWidth - 30;
        let height = width / ratio;
        
        if (height > pdfHeight - 45) {
          height = pdfHeight - 45;
          width = height * ratio;
        }
        
        const x = (pdfWidth - width) / 2;
        const y = 25 + (pdfHeight - 25 - height) / 2;

        pdf.addImage(imgData, 'PNG', x, y, width, height);
        
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text(`Página ${i + 2} de ${visibleCharts.length + 1}`, pdfWidth - 25, pdfHeight - 10, { align: 'right' });
      }

      pdf.save(`dashboard-completo-${event.id}.pdf`);
    } catch (error) {
      console.error('Error generating full dashboard PDF:', error);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const toggleVisibility = (chartId: string) => {
    const newHidden = hiddenCharts.includes(chartId)
      ? hiddenCharts.filter(id => id !== chartId)
      : [...hiddenCharts, chartId];
    
    setHiddenCharts(newHidden);
    localStorage.setItem(visibilityStorageKey, JSON.stringify(newHidden));
  };

  const toggleWidth = (chartId: string) => {
    const currentWidth = chartWidths[chartId] || 'half';
    const newWidth: 'half' | 'full' = currentWidth === 'half' ? 'full' : 'half';
    const newWidths: Record<string, 'half' | 'full'> = { ...chartWidths, [chartId]: newWidth };
    
    setChartWidths(newWidths);
    localStorage.setItem(widthStorageKey, JSON.stringify(newWidths));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setChartOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        const newOrder = arrayMove(items, oldIndex, newIndex);
        localStorage.setItem(orderStorageKey, JSON.stringify(newOrder));
        return newOrder;
      });
    }
  };

  const orderedCharts = chartOrder.map(id => AVAILABLE_CHARTS.find(c => c.id === id)).filter(Boolean) as typeof AVAILABLE_CHARTS;
  const visibleCharts = orderedCharts.filter(chart => !hiddenCharts.includes(chart.id));

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <AnimatePresence>
        {showWelcome && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-[2rem] p-8 text-white shadow-2xl shadow-emerald-200 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <Sparkles size={120} />
            </div>
            
            <div className="relative z-10 space-y-6 max-w-2xl">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">
                  Olá, {user?.name || 'Usuário'},
                </h2>
                <p className="text-emerald-50 text-lg leading-relaxed">
                  Esse evento é novo, vou te ajudar a configurá-lo para que seu Manual do Expositor fique pronto o mais rápido possível e você possa utilizá-lo.
                </p>
              </div>
              
              <div className="flex items-center gap-4 pt-2">
                <button 
                  onClick={() => {
                    handleDismissWelcome();
                    onStartConfig();
                  }}
                  className="bg-white text-emerald-700 px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-50 transition-all hover:scale-105 active:scale-95 shadow-lg"
                >
                  Vamos começar
                  <ArrowRight size={20} />
                </button>
                <button 
                  onClick={handleDismissWelcome}
                  className="text-emerald-100 hover:text-white px-6 py-4 font-semibold transition-colors"
                >
                  Configurar depois
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">{event.title}</h1>
        <div className="flex flex-wrap items-center gap-3">
          {visibleCharts.length > 0 && (
            <button
              onClick={exportFullDashboardToPdf}
              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-5 py-3 rounded-2xl flex items-center gap-2 font-semibold transition-all hover:border-slate-300"
            >
              <Download size={18} className="text-emerald-500" />
              Exportar Dashboard
            </button>
          )}
          <button 
            onClick={() => setIsManagingVisibility(!isManagingVisibility)}
            className={cn(
              "border px-6 py-3 rounded-2xl flex items-center gap-2 font-semibold transition-all",
              isManagingVisibility 
                ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20" 
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            {isManagingVisibility ? <Save size={20} /> : <Settings size={20} />}
            {isManagingVisibility ? 'Concluir Edição' : 'Gerenciar Dashboard'}
          </button>
        </div>
      </div>

      {/* Fixed Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Earning (Navy) */}
        <div className="bg-[#0f172a] text-white p-6 rounded-[24px] border border-slate-800 shadow-xl flex flex-col justify-between h-36 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <CreditCard size={64} />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Faturamento</span>
            <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-white font-extrabold text-sm">$</span>
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight mt-1">
              R$ {stats.totalEarnings.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </h3>
            {stats.hasData ? (
              <span className="text-emerald-400 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                <TrendingUp className="w-3 h-3 animate-pulse" /> +5.2% esta semana
              </span>
            ) : (
              <span className="text-slate-500 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                Sem faturamento registrado
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Expositores (White/Orange) */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group hover:border-orange-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Users size={64} className="text-orange-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Expositores</span>
            <span className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
              <Users size={16} />
            </span>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight mt-1">
              {stats.exhibitorsCount}
            </h3>
            {stats.hasData ? (
              <span className="text-orange-500 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                <TrendingUp className="w-3 h-3" /> +3 novos indicados
              </span>
            ) : (
              <span className="text-slate-400 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                Aguardando expositores
              </span>
            )}
          </div>
        </div>

        {/* Card 3: Credenciais (White/Yellow) */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group hover:border-amber-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <ClipboardList size={64} className="text-amber-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Credenciais</span>
            <span className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
              <ClipboardList size={16} />
            </span>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight mt-1">
              {stats.credentialsCount}
            </h3>
            {stats.hasData ? (
              <span className="text-emerald-500 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                <TrendingUp className="w-3 h-3" /> 100% digitalizadas
              </span>
            ) : (
              <span className="text-slate-400 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                Nenhuma credencial gerada
              </span>
            )}
          </div>
        </div>

        {/* Card 4: Prestadores (White/Blue) */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group hover:border-blue-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Briefcase size={64} className="text-blue-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Prestadores</span>
            <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
              <Briefcase size={16} />
            </span>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight mt-1 flex items-baseline gap-1">
              {stats.providersCount} <span className="text-xs font-bold text-slate-400">ativos</span>
            </h3>
            {stats.hasData ? (
              <span className="text-blue-500 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                <Star className="w-3 h-3 fill-current" /> Nota média: {stats.rating.toLocaleString('pt-BR')}
              </span>
            ) : (
              <span className="text-slate-400 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-1">
                Aguardando prestadores
              </span>
            )}
          </div>
        </div>
      </div>

      {isManagingVisibility && (
        <div className="bg-white p-6 rounded-3xl border border-emerald-200 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2 mb-4 text-emerald-700">
            <Settings size={20} />
            <h3 className="text-lg font-bold">Organizar Dashboard</h3>
          </div>
          <p className="text-sm text-slate-500 mb-6">Arraste os itens pelo ícone lateral para alterar a ordem, controle a visibilidade com o olho e escolha o tipo de gráfico.</p>
          
          <div className="space-y-2 max-w-2xl">
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={chartOrder}
                strategy={verticalListSortingStrategy}
              >
                {chartOrder.map((id) => {
                  const chart = AVAILABLE_CHARTS.find(c => c.id === id)!;
                  const isHidden = hiddenCharts.includes(id);
                  const width = chartWidths[id] || 'half';
                  return (
                    <SortableItem 
                      key={id} 
                      id={id} 
                      chart={chart} 
                      isHidden={isHidden} 
                      width={width}
                      chartType={chartTypes[id] || 'bar'}
                      onToggleVisibility={toggleVisibility} 
                      onToggleWidth={toggleWidth}
                      onChangeChartType={changeChartType}
                    />
                  );
                })}
              </SortableContext>
            </DndContext>
          </div>
        </div>
      )}

      {/* Static 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleCharts.length > 0 ? (
          visibleCharts.map(chart => {
            const isFullWidth = chartWidths[chart.id] === 'full';
            const currentType = chartTypes[chart.id] || 'bar';
            return (
              <div 
                key={chart.id} 
                id={`chart-container-${chart.id}`}
                className={cn(
                  "bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden min-h-[440px] transition-all hover:shadow-md duration-300 hover:border-slate-200",
                  isFullWidth ? "lg:col-span-2" : "lg:col-span-1"
                )}
              >
                <div className="px-6 py-5 border-b border-slate-100 bg-white flex justify-between items-center">
                  <div>
                    <h2 className="text-[13px] font-black text-slate-800 uppercase tracking-wider">
                      {chart.title}
                    </h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Indicador do Evento</p>
                  </div>
                  <div className="flex items-center gap-2 header-actions">
                    <button 
                      type="button" 
                      onClick={() => exportChartToPdf(chart.id, chart.title)}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Download size={10} />
                      Exportar
                    </button>
                    <BarChart3 size={14} className="text-slate-300" />
                  </div>
                </div>
                <div className="flex-grow p-6 flex items-center justify-center bg-slate-50/20">
                  <ChartPlaceholder chartId={chart.id} chartType={currentType} eventId={event.id} />
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-20 text-center space-y-4 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
              <EyeOff size={32} className="text-slate-300" />
            </div>
            <div>
              <p className="text-slate-500 font-medium">Nenhum gráfico visível no momento.</p>
              <button 
                onClick={() => setIsManagingVisibility(true)}
                className="text-emerald-600 font-bold hover:underline mt-2"
              >
                Gerenciar Visibilidade
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
