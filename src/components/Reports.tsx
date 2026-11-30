import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, FileText, CheckCircle2, ChevronRight, GripVertical, FileBarChart, X, Download, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import jsPDF from 'jspdf';
import { domToPng } from 'modern-screenshot';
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
import * as XLSX from 'xlsx';

interface Field {
  id: string;
  label: string;
  active: boolean;
  section: string;
}

interface Report {
  id: string;
  name: string;
  tag: string;
  active: boolean;
  fields: Field[];
}

interface SortableItemProps {
  id: string;
  field: Field;
}

const SortableFieldItem: React.FC<SortableItemProps> = ({ id, field }) => {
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
    zIndex: isDragging ? 100 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-slate-50 dark:bg-zinc-900/40 p-3 rounded-lg flex items-center gap-3 group transition-shadow",
        isDragging ? "shadow-lg ring-2 ring-emerald-500/20 bg-white dark:bg-zinc-850" : "hover:bg-slate-100 dark:hover:bg-zinc-800/30"
      )}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 hover:bg-slate-200 dark:hover:bg-zinc-800 rounded">
        <GripVertical className="w-4 h-4 text-slate-300 dark:text-zinc-600 group-hover:text-slate-400 dark:group-hover:text-zinc-500" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-slate-700 dark:text-zinc-300">{field.label}</div>
        <div className="text-[10px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider">{field.section}</div>
      </div>
    </div>
  );
};

export const Reports: React.FC = () => {
  const [view, setView] = useState<'list' | 'create'>('list');
  const [isFechamentoModalOpen, setIsFechamentoModalOpen] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState('');
  const [selectedEvento, setSelectedEvento] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const [reports, setReports] = useState<Report[]>([
    { id: '1', name: 'Relatório Financeiro', tag: 'Tech House', active: false, fields: [] },
    { id: '2', name: 'Relatório Financeiro - Geral', tag: 'Cliente', active: true, fields: [] }
  ]);
  const [reportName, setReportName] = useState('Novo relatório modelo');
  const [isEditingName, setIsEditingName] = useState(false);

  const [expositorFields, setExpositorFields] = useState<Field[]>([
    { id: 'exp-cnpj', label: 'CNPJ', active: true, section: 'Expositor' },
    { id: 'exp-razao', label: 'Razão Social', active: true, section: 'Expositor' },
    { id: 'exp-fantasia', label: 'Nome Fantasia', active: false, section: 'Expositor' },
    { id: 'exp-endereco', label: 'Endereço Completo', active: false, section: 'Expositor' },
    { id: 'exp-contato', label: 'Dados Contato chave', active: false, section: 'Expositor' }
  ]);

  const [prestadoraFields, setPrestadoraFields] = useState<Field[]>([
    { id: 'pre-cnpj', label: 'CNPJ', active: false, section: 'Prestadora' },
    { id: 'pre-razao', label: 'Razão Social', active: false, section: 'Prestadora' },
    { id: 'pre-fantasia', label: 'Nome Fantasia', active: false, section: 'Prestadora' },
    { id: 'pre-endereco', label: 'Endereço Completo', active: false, section: 'Prestadora' },
    { id: 'pre-contato', label: 'Dados Contato chave', active: false, section: 'Prestadora' }
  ]);

  const [pedidoFields, setPedidoFields] = useState<Field[]>([
    { id: 'ped-pedido', label: 'Pedido', active: false, section: 'Pedido' },
    { id: 'ped-qtd', label: 'Qtd e Descrição', active: false, section: 'Pedido' },
    { id: 'ped-valor', label: 'Valor', active: false, section: 'Pedido' },
    { id: 'ped-desconto', label: 'Desconto', active: false, section: 'Pedido' },
    { id: 'ped-pago', label: 'Valor Pago', active: false, section: 'Pedido' },
    { id: 'ped-data', label: 'Data do Pedido', active: false, section: 'Pedido' },
    { id: 'ped-resp', label: 'Responsável pela solicitação', active: false, section: 'Pedido' },
    { id: 'ped-status', label: 'Status de pagamento', active: false, section: 'Pedido' },
    { id: 'ped-datapag', label: 'Data de pagamento', active: false, section: 'Pedido' },
    { id: 'ped-forma', label: 'Forma de Pagamento', active: false, section: 'Pedido' },
    { id: 'ped-origem', label: 'Origem', active: false, section: 'Pedido' }
  ]);

  const [orderedActiveFields, setOrderedActiveFields] = useState<Field[]>([]);

  // Sync ordered fields when individual fields change
  useEffect(() => {
    const allActive = [
      ...expositorFields.filter(f => f.active),
      ...prestadoraFields.filter(f => f.active),
      ...pedidoFields.filter(f => f.active)
    ];

    setOrderedActiveFields(prev => {
      // Keep existing order for fields that are still active
      const stillActive = prev.filter(p => allActive.some(a => a.id === p.id));
      // Add new active fields at the end
      const newlyActive = allActive.filter(a => !prev.some(p => p.id === a.id));
      return [...stillActive, ...newlyActive];
    });
  }, [expositorFields, prestadoraFields, pedidoFields]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setOrderedActiveFields((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const toggleField = (section: 'expositor' | 'prestadora' | 'pedido', index: number) => {
    if (section === 'expositor') {
      const newFields = [...expositorFields];
      newFields[index].active = !newFields[index].active;
      setExpositorFields(newFields);
    } else if (section === 'prestadora') {
      const newFields = [...prestadoraFields];
      newFields[index].active = !newFields[index].active;
      setPrestadoraFields(newFields);
    } else if (section === 'pedido') {
      const newFields = [...pedidoFields];
      newFields[index].active = !newFields[index].active;
      setPedidoFields(newFields);
    }
  };

  const toggleAll = (section: 'expositor' | 'prestadora' | 'pedido') => {
    if (section === 'expositor') {
      const allActive = expositorFields.every(f => f.active);
      setExpositorFields(expositorFields.map(f => ({ ...f, active: !allActive })));
    } else if (section === 'prestadora') {
      const allActive = prestadoraFields.every(f => f.active);
      setPrestadoraFields(prestadoraFields.map(f => ({ ...f, active: !allActive })));
    } else if (section === 'pedido') {
      const allActive = pedidoFields.every(f => f.active);
      setPedidoFields(pedidoFields.map(f => ({ ...f, active: !allActive })));
    }
  };

  const [editingReport, setEditingReport] = useState<any>(null);

  const handleEditReport = (report: any) => {
    setReportName(report.name);
    // In a real app, we would load the fields for this report
    setEditingReport(report);
    setView('create');
  };

  const handleSaveReport = () => {
    if (editingReport) {
      setReports(prev => prev.map(r => r.id === editingReport.id ? { ...r, name: reportName, fields: orderedActiveFields } : r));
    } else {
      const newReport: Report = {
        id: Math.random().toString(36).substr(2, 9),
        name: reportName,
        tag: 'Tech House', // Default tag
        active: true,
        fields: orderedActiveFields
      };
      setReports(prev => [...prev, newReport]);
    }
    setView('list');
    setEditingReport(null);
    setReportName('Novo relatório modelo');
  };

  const handleDownloadReport = (report: Report) => {
    const data = report.fields.map(f => ({
      'Seção': f.section,
      'Campo': f.label
    }));

    if (data.length === 0) {
      data.push({ 'Seção': 'Nenhum campo selecionado', 'Campo': '' });
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Campos do Relatório");

    // Add metadata sheet
    const metaData = [
      { 'Propriedade': 'Relatório', 'Valor': report.name },
      { 'Propriedade': 'Tag', 'Valor': report.tag },
      { 'Propriedade': 'Status', 'Valor': report.active ? 'Ativado' : 'Desativado' }
    ];
    const wsMeta = XLSX.utils.json_to_sheet(metaData);
    XLSX.utils.book_append_sheet(wb, wsMeta, "Informações Gerais");

    XLSX.writeFile(wb, `${report.name.toLowerCase().replace(/\s+/g, '_')}.xlsx`);
  };

  const generateFechamentoPdf = async () => {
    if (!selectedCliente || !selectedEvento) return;
    
    setIsGeneratingPdf(true);
    
    // Create a temporary container for the PDF content
    const element = document.getElementById('pdf-content');
    if (!element) {
      setIsGeneratingPdf(false);
      return;
    }

    try {
      // Temporarily show the element to capture it
      element.style.display = 'block';
      
      const imgData = await domToPng(element, {
        scale: 2,
        width: 1200,
        height: element.scrollHeight,
        backgroundColor: '#ffffff'
      });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`fechamento_${selectedEvento.toLowerCase().replace(/\s+/g, '_')}.pdf`);
      
      element.style.display = 'none';
      setIsFechamentoModalOpen(false);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const statsData = [
    { name: 'Jan', vendas: 4000, inscricoes: 2400 },
    { name: 'Feb', vendas: 3000, inscricoes: 1398 },
    { name: 'Mar', vendas: 2000, inscricoes: 9800 },
    { name: 'Apr', vendas: 2780, inscricoes: 3908 },
    { name: 'May', vendas: 1890, inscricoes: 4800 },
    { name: 'Jun', vendas: 2390, inscricoes: 3800 },
  ];

  const pieData = [
    { name: 'Expositores', value: 400 },
    { name: 'Visitantes', value: 300 },
    { name: 'Organizadores', value: 300 },
    { name: 'Patrocinadores', value: 200 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const renderFechamentoModal = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-950 rounded-3xl w-full max-w-md p-8 shadow-2xl border border-transparent dark:border-zinc-800/60 relative">
        <button 
          onClick={() => setIsFechamentoModalOpen(false)}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Fechamento Geral</h2>
            <p className="text-slate-500 dark:text-zinc-400">Selecione o cliente e o evento para gerar o relatório</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Cliente</label>
              <select 
                value={selectedCliente}
                onChange={(e) => setSelectedCliente(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white transition-all"
              >
                <option value="" className="dark:bg-zinc-950">Selecione o Cliente</option>
                <option value="Tech House" className="dark:bg-zinc-950">Tech House</option>
                <option value="Global Events" className="dark:bg-zinc-950">Global Events</option>
                <option value="Creative Solutions" className="dark:bg-zinc-950">Creative Solutions</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Evento</label>
              <select 
                value={selectedEvento}
                onChange={(e) => setSelectedEvento(e.target.value)}
                className="w-full bg-slate-50 dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-white transition-all"
              >
                <option value="" className="dark:bg-zinc-950">Selecione o Evento</option>
                <option value="Expo Tech 2026" className="dark:bg-zinc-950">Expo Tech 2026</option>
                <option value="Summit Global 2026" className="dark:bg-zinc-950">Summit Global 2026</option>
                <option value="Design Week 2026" className="dark:bg-zinc-950">Design Week 2026</option>
              </select>
            </div>
          </div>

          <button 
            onClick={generateFechamentoPdf}
            disabled={!selectedCliente || !selectedEvento || isGeneratingPdf}
            className={cn(
              "w-full py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-3",
              (!selectedCliente || !selectedEvento || isGeneratingPdf)
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-emerald-500 hover:bg-emerald-600 text-white transform hover:-translate-y-1"
            )}
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Gerar Fechamento
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderList = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Relatórios e Estatísticas</h1>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsFechamentoModalOpen(true)}
            className="bg-slate-100 dark:bg-zinc-900/30 dark:backdrop-blur-md hover:bg-slate-200 dark:hover:bg-zinc-800/40 border border-transparent dark:border-zinc-800/60 text-slate-700 dark:text-zinc-300 py-2 px-6 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <FileBarChart className="w-4 h-4" />
            Fechamento geral
          </button>
          <button 
            onClick={() => {
              setEditingReport(null);
              setReportName('Novo relatório modelo');
              setView('create');
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Criar
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">Buscar</p>
        <div className="relative max-w-md">
          <input 
            type="text" 
            placeholder="Finance"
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
        {reports.map((report) => (
          <div key={report.id} className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center justify-between transition-all duration-300">
            <div className="flex items-center gap-4">
              <div 
                onClick={() => setReports(prev => prev.map(r => r.id === report.id ? { ...r, active: !r.active } : r))}
                className={cn(
                  "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                  report.active ? "bg-emerald-500" : "bg-slate-200 dark:bg-zinc-700"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                  report.active ? "right-1" : "left-1"
                )} />
              </div>
              <span className="font-semibold text-slate-800 dark:text-white">{report.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-md",
                report.tag === 'Tech House' ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400" : "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
              )}>
                {report.tag}
              </span>
              <button 
                onClick={() => handleEditReport(report)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              {report.tag === 'Tech House' && (
                <button 
                  onClick={() => handleDownloadReport(report)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCreate = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        {isEditingName ? (
          <input
            type="text"
            value={reportName}
            onChange={(e) => setReportName(e.target.value)}
            onBlur={() => setIsEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
            autoFocus
            className="text-3xl font-bold text-slate-900 dark:text-white bg-transparent border-b-2 border-emerald-500 outline-none"
          />
        ) : (
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{reportName}</h1>
        )}
        <Edit2 
          className="w-5 h-5 text-emerald-500 cursor-pointer" 
          onClick={() => setIsEditingName(!isEditingName)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-12">
          {/* Section: Dados da empresa expositora */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Dados da empresa expositora</h3>
              <button 
                onClick={() => toggleAll('expositor')}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-zinc-800/60 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <Plus className={cn("w-4 h-4 transition-transform", expositorFields.every(f => f.active) && "rotate-45")} />
              </button>
              <span className="text-sm text-slate-500 dark:text-zinc-400">Incluir todos</span>
            </div>
            <div className="flex flex-wrap gap-6">
              {expositorFields.map((field, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div 
                    onClick={() => toggleField('expositor', i)}
                    className={cn(
                      "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                      field.active ? "bg-emerald-500" : "bg-slate-200 dark:bg-zinc-700"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      field.active ? "right-1" : "left-1"
                    )} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">{field.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Dados da empresa prestadora */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Dados da empresa prestadora</h3>
              <button 
                onClick={() => toggleAll('prestadora')}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-zinc-800/60 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <Plus className={cn("w-4 h-4 transition-transform", prestadoraFields.every(f => f.active) && "rotate-45")} />
              </button>
              <span className="text-sm text-slate-500 dark:text-zinc-400">Incluir todos</span>
            </div>
            <div className="flex flex-wrap gap-6">
              {prestadoraFields.map((field, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div 
                    onClick={() => toggleField('prestadora', i)}
                    className={cn(
                      "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                      field.active ? "bg-emerald-500" : "bg-slate-200 dark:bg-zinc-700"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      field.active ? "right-1" : "left-1"
                    )} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">{field.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Dados de pedido */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Dados de pedido</h3>
              <button 
                onClick={() => toggleAll('pedido')}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-zinc-800/60 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors"
              >
                <Plus className={cn("w-4 h-4 transition-transform", pedidoFields.every(f => f.active) && "rotate-45")} />
              </button>
              <span className="text-sm text-slate-500 dark:text-zinc-400">Incluir todos</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
              {pedidoFields.map((field, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div 
                    onClick={() => toggleField('pedido', i)}
                    className={cn(
                      "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                      field.active ? "bg-emerald-500" : "bg-slate-200 dark:bg-zinc-700"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      field.active ? "right-1" : "left-1"
                    )} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-zinc-300">{field.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-8 rounded-3xl border border-slate-100 dark:border-zinc-800/60 shadow-sm space-y-6 min-h-[400px] transition-all duration-300">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white text-center">Ordem dos Campos</h3>
              <div className="space-y-3">
                {orderedActiveFields.length > 0 ? (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={orderedActiveFields.map(f => f.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3">
                        {orderedActiveFields.map((field) => (
                          <SortableFieldItem key={field.id} id={field.id} field={field} />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                ) : (
                  <div className="text-center text-slate-400 py-12 text-sm italic">
                    Nenhum campo selecionado
                  </div>
                )}
              </div>
           </div>
           <button 
             onClick={handleSaveReport}
             className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-xl font-bold transition-colors shadow-sm"
           >
             Finalizar
           </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {view === 'list' ? renderList() : renderCreate()}
      {isFechamentoModalOpen && renderFechamentoModal()}
      
      {/* Hidden container for PDF generation */}
      <div id="pdf-content" style={{ display: 'none', width: '1200px', padding: '40px', backgroundColor: 'white' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#0f172a' }}>Relatório de Fechamento Geral</h1>
          <p style={{ fontSize: '18px', color: '#64748b' }}>{selectedCliente} - {selectedEvento}</p>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>Gerado em: {new Date().toLocaleDateString()}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
          <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>Vendas vs Inscrições</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="vendas" fill="#10b981" name="Vendas" />
                  <Bar dataKey="inscricoes" fill="#3b82f6" name="Inscrições" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>Distribuição de Participantes</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '16px', gridColumn: 'span 2' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>Tendência de Crescimento</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={statsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="vendas" stroke="#10b981" strokeWidth={3} />
                  <Line type="monotone" dataKey="inscricoes" stroke="#3b82f6" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '40px', borderTop: '1px solid #e2e8f0', paddingTop: '20px', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
          Este relatório é confidencial e destinado apenas para fins informativos.
        </div>
      </div>
    </>
  );
};
