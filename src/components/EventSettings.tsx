import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { FileText, Mail, Calendar, CreditCard, ChevronDown, ChevronRight, FileJson, Bell, Download, Clock, ClipboardList, LayoutGrid, Settings, Info, Check, Users, UserCog, Building2, Plus, Trash2, PlusCircle, DollarSign, Globe, X, MapPin, BarChart3, ChevronLeft, AlertCircle, GripVertical, ExternalLink, Link, Copy, Home, Rocket, ShoppingCart, CheckSquare, Wrench, Layers, Ticket, Smartphone, Headphones, Upload } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { QuillEditor } from './QuillEditor';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface EventSettingsProps {
  event: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onUpdateEvent: (event: any) => void;
  user: any;
}

const SortableFormItem = ({ form, onEdit, onDelete, onDuplicate }: { form: any, onEdit: () => void, onDelete: () => void, onDuplicate: () => void }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: form.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    boxShadow: isDragging ? '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' : undefined,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={cn("bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-start gap-4 group hover:border-emerald-200 transition-all relative", isDragging && "border-emerald-500")}
    >
      <div 
        {...attributes} 
        {...listeners}
        className="w-8 h-12 flex items-center justify-center shrink-0 text-slate-300 cursor-grab active:cursor-grabbing hover:text-slate-500"
      >
        <GripVertical size={20} />
      </div>
      <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
        <FileJson size={24} />
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-slate-900">{form.name.pt}</h4>
        <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-wider">{form.typeName}</p>
        <div className="flex items-center gap-3 mt-3">
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Ativo</span>
          <div className="w-1 h-1 bg-slate-200 rounded-full" />
          <span className="text-[10px] text-slate-400 font-medium">Prazo: {form.deadline ? new Date(form.deadline).toLocaleDateString('pt-BR') : 'Sem prazo'}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all">
        <button 
          onClick={onDuplicate}
          title="Duplicar formulário"
          className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-emerald-600 transition-all"
        >
          <Copy size={18} />
        </button>
        <button 
          onClick={onEdit}
          title="Configurar formulário"
          className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-emerald-600 transition-all"
        >
          <Settings size={18} />
        </button>
        <button 
          onClick={onDelete}
          title="Excluir formulário"
          className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-red-500 transition-all"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

const AVAILABLE_MENU_ICONS = [
  { name: 'Home', icon: Home, label: 'Início / Home' },
  { name: 'Rocket', icon: Rocket, label: 'Onboarding' },
  { name: 'ShoppingCart', icon: ShoppingCart, label: 'Pedidos' },
  { name: 'CheckSquare', icon: CheckSquare, label: 'Tarefas' },
  { name: 'Wrench', icon: Wrench, label: 'Serviços Oficiais' },
  { name: 'Layers', icon: Layers, label: 'Projetos' },
  { name: 'Download', icon: Download, label: 'Downloads' },
  { name: 'Ticket', icon: Ticket, label: 'Convites' },
  { name: 'Smartphone', icon: Smartphone, label: 'Coletor de Contatos' },
  { name: 'Headphones', icon: Headphones, label: 'Suporte' },
  { name: 'Bell', icon: Bell, label: 'Notificações' },
  { name: 'LayoutGrid', icon: LayoutGrid, label: 'Geral / Layout' },
  { name: 'FileText', icon: FileText, label: 'Formulários' },
  { name: 'CreditCard', icon: CreditCard, label: 'Financeiro' },
  { name: 'Building2', icon: Building2, label: 'Empresas' }
];

const SortableMenuItem = ({ item, index, totalItems, onChange, onMoveUp, onMoveDown, menuCategories }: { 
  item: any, 
  index: number, 
  totalItems: number, 
  onChange: (updated: any) => void,
  onMoveUp: () => void,
  onMoveDown: () => void,
  menuCategories?: string[]
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.originalId || item.id });
  const [isExpanded, setIsExpanded] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    boxShadow: isDragging ? '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' : undefined,
  };

  const currentIconName = item.icon || 'LayoutGrid';
  const isCustomPng = currentIconName.startsWith('data:image/');
  const selectedIconObj = isCustomPng ? null : (AVAILABLE_MENU_ICONS.find(i => i.name === currentIconName) || AVAILABLE_MENU_ICONS[0]);
  const IconComponent = selectedIconObj ? selectedIconObj.icon : LayoutGrid;
  const iconColor = item.iconColor || 'white';

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={cn("bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all", isDragging && "border-emerald-500 shadow-lg")}
    >
      <div className="p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div 
            {...attributes} 
            {...listeners}
            className="text-slate-300 cursor-grab active:cursor-grabbing hover:text-slate-500 p-1"
          >
            <GripVertical size={18} />
          </div>
          
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
            {isCustomPng ? (
              <img src={currentIconName} className="w-6 h-6 object-contain" alt="" />
            ) : (
              <IconComponent size={20} className={iconColor === 'black' ? 'text-slate-900' : 'text-slate-400'} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={item.label || ''} 
                onChange={(e) => {
                  onChange({ ...item, label: e.target.value });
                }}
                className="bg-transparent border-b border-transparent hover:border-slate-200 focus:border-emerald-500 font-bold text-slate-800 focus:outline-none px-1 text-sm py-0.5 flex-1"
                placeholder="Nome do Menu"
              />
              {item.category && (
                <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0">
                  {item.category}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider px-1 mt-0.5">{item.originalId}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            type="button"
            onClick={() => onChange({ ...item, disabled: !item.disabled })}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer",
              item.disabled 
                ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100" 
                : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
            )}
            title={item.disabled ? "Ativar item de menu" : "Desativar item de menu"}
          >
            {item.disabled ? 'Inativo' : 'Ativo'}
          </button>

          <button 
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors",
              isExpanded 
                ? "bg-slate-900 text-white border-slate-900" 
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
            )}
          >
            Personalizar
          </button>

          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
            <button 
              type="button"
              disabled={index === 0}
              onClick={onMoveUp}
              className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
              title="Mover para cima"
            >
              ↑
            </button>
            <button 
              type="button"
              disabled={index === totalItems - 1}
              onClick={onMoveDown}
              className="p-1.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
              title="Mover para baixo"
            >
              ↓
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden bg-slate-50 border-t border-slate-100"
          >
            <div className="p-5 space-y-4">
              {/* Category selector */}
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Título de Separação (Grupo)</span>
                <select
                  value={item.category || ''}
                  onChange={(e) => onChange({ ...item, category: e.target.value })}
                  className="w-full max-w-xs p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="">Nenhum (Sem separação)</option>
                  {(menuCategories || []).map((cat: string) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Icon Color Picker */}
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Cor do Ícone</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onChange({ ...item, iconColor: 'white' })}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer",
                      iconColor === 'white' 
                        ? "bg-white text-slate-900 border-slate-900 shadow-sm" 
                        : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                    )}
                  >
                    <div className="w-3.5 h-3.5 rounded-full border border-slate-300 bg-white" />
                    Branco / Padrão
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...item, iconColor: 'black' })}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer",
                      iconColor === 'black' 
                        ? "bg-slate-900 text-white border-slate-900 shadow-sm" 
                        : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
                    )}
                  >
                    <div className="w-3.5 h-3.5 rounded-full bg-black" />
                    Preto
                  </button>
                </div>
              </div>

              {/* Icon Picker Grid */}
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Selecionar Ícone</span>
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 gap-2 bg-white p-3 rounded-2xl border border-slate-200">
                  {AVAILABLE_MENU_ICONS.map((ico) => {
                    const SelectedComponent = ico.icon;
                    const isSelected = currentIconName === ico.name;
                    return (
                      <button
                        key={ico.name}
                        type="button"
                        onClick={() => onChange({ ...item, icon: ico.name })}
                        className={cn(
                          "aspect-square rounded-xl border flex flex-col items-center justify-center p-2 transition-all gap-1 text-slate-600 hover:text-slate-900 cursor-pointer",
                          isSelected 
                            ? "bg-emerald-50 border-emerald-400 text-emerald-700 scale-105 shadow-sm" 
                            : "border-slate-100 hover:bg-slate-50"
                        )}
                        title={ico.label}
                      >
                        <SelectedComponent size={20} />
                        <span className="text-[8px] font-semibold text-center truncate w-full">{ico.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Import Custom PNG Icon */}
              <div className="mt-4 pt-4 border-t border-slate-200/60 bg-slate-100/40 p-4 rounded-2xl border border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Importar Ícone Personalizado (PNG)</span>
                <div className="flex flex-wrap gap-3 items-center">
                  <label className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm">
                    <Upload size={14} />
                    Importar Ícone PNG
                    <input 
                      type="file" 
                      accept="image/png" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const dataUrl = event.target?.result as string;
                            onChange({ ...item, icon: dataUrl });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  
                  {isCustomPng && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <img src={currentIconName} className="w-5 h-5 object-contain" alt="Custom icon" />
                      <span className="text-xs font-semibold text-slate-600">Ícone PNG Atual</span>
                      <button 
                        type="button" 
                        onClick={() => onChange({ ...item, icon: 'LayoutGrid' })}
                        className="text-slate-400 hover:text-red-500 font-bold ml-1 text-sm leading-none cursor-pointer"
                        title="Remover ícone personalizado"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">Recomendado: imagem PNG com fundo transparente, proporção quadrada (ex: 64x64px).</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const calculateQtyForSim = (area: number, product: any): number => {
  const sqmX = Number(product.autoQtyPerSqmX || 25);
  const qtyY = Number(product.autoQtyPerSqmY || 1);
  const rule = product.roundUpRule || 'always';
  const threshold = Number(product.roundUpThreshold !== undefined ? product.roundUpThreshold : 0);

  if (!sqmX || sqmX <= 0) return 0;

  const baseRatio = area / sqmX;
  const baseQty = Math.floor(baseRatio);
  const remainderRatio = baseRatio - baseQty;
  const remainderPercent = remainderRatio * 100;

  let finalFactor = baseQty;
  if (rule === 'always') {
    if (remainderRatio > 0) {
      finalFactor += 1;
    }
  } else if (rule === 'tolerance') {
    if (remainderPercent > threshold) {
      finalFactor += 1;
    }
  } else if (rule === 'floor') {
    // Keep baseQty (Sempre arredondar para baixo)
  } else {
    // Fallback: Situation A (always round up)
    if (remainderRatio > 0) {
      finalFactor += 1;
    }
  }

  return finalFactor * qtyY;
};

export const EventSettings: React.FC<EventSettingsProps> = ({ event, activeTab, setActiveTab, onUpdateEvent, user }) => {
  const [formData, setFormData] = useState({
    id: event.id,
    name: event.title || '',
    startDate: event.startDate || '',
    endDate: event.endDate || '',
    eventDates: event.eventDates || { start: '', end: '' },
    assemblyDates: event.assemblyDates || { start: '', end: '' },
    decorationDates: event.decorationDates || { start: '', end: '' },
    disassemblyDates: event.disassemblyDates || { start: '', end: '' },
    agenda: event.agenda || [] as any[],
    location: event.location || '',
    deactivationMessage: event.deactivationMessage || 'O acesso (login) ao Manual do Expositor foi encerrado. Caso precise de ajuda ou informações adicionais, entre em contato com a organização do evento.',
    manualAccessDates: event.manualAccessDates || { start: '', end: '' },
    ccEmails: event.ccEmails || [] as string[],
    enableCC: event.enableCC || false,
    paymentMethods: event.paymentMethods || { boleto: false, pix: false, creditCard: false },
    financial: event.financial || { companyName: '', cnpj: '', agency: '', account: '' },
    themes: event.themes || {
      desktop: { pt: '', en: '', es: '' },
      mobile: { pt: '', en: '', es: '' },
      colors: { background: '#ffffff', font: '#000000' }
    },
    texts: {
      acceptance: { 
        pt: event.texts?.acceptance?.pt || '<p>Prezado Expositor,</p><p>Bem-vindo à Plataforma EuVou - Área do Expositor.</p><p>Para que seu evento seja um sucesso, a partir de agora, você é o responsável pelo gerenciamento das informações, preenchimento e envio dos formulários necessários referentes ao seu estande nas datas limites.</p><p>Orientamos a reservar um período de aproximadamente 1h30m, para a leitura do Manual do Expositor. Isso é muito importante.</p><p>Para acessar o conteúdo do Manual e declarar-se responsável por ele é só clicar no de acordo.</p>', 
        en: event.texts?.acceptance?.en || '<p>Dear Exhibitor,</p><p>Welcome to \'EuVou\' website - EuVou - Área do Expositor.</p><p>From now on, you are responsible for managing the information and completing the necessary forms referring to your stand - before the deadlines. These are mandatory steps to make your event to be a success.</p><p>We advise you to set aside a period of approximately 1h30m to read the Exhibitor\'s Manual. This is very important.</p><p>To access the Manual content and declare yourself responsible for it, just click on "I agree".</p>', 
        es: event.texts?.acceptance?.es || '<p>Estimado expositor,</p><p>Sea bien venido al sitio EuVou - Área do Expositor.</p><p>Para que su evento sea um exito, a partir de ahora ud. eres el responsable de gestionar la información, llenando y enviando de los formularios necesarios referentes a su stand em las fechas indicadas.</p><p>Le recomendamos reservar un tiempo aproximado de 1h30m para leer el Manual del Expositor. Eso es muy importante.</p><p>Para acceder al contenido del Manual y declararte responsable del mismo, basta hacer click en el acuerdo.</p>' 
      },
      cartDeclaration: { 
        pt: event.texts?.cartDeclaration?.pt || '<p>Declaro estar ciente de que:</p><ul><li>A confirmação do pedido está vinculada à aprovação do pagamento, independentemente da forma escolhida (PIX, boleto bancário ou cartão de crédito);</li><li>Os itens adquiridos são de minha inteira responsabilidade, incluindo conferência, escolha e utilização durante o evento;</li><li>Não serão aceitas alterações após a confirmação do pedido, salvo conforme regras estabelecidas pela organização;</li><li>Comprometo-me a cumprir todas as normas, prazos e orientações descritas no manual do expositor.</li></ul><p>Por fim, assumo total responsabilidade pelas informações fornecidas e pelos serviços contratados por meio deste carrinho de compras.</p>', 
        en: event.texts?.cartDeclaration?.en || '<p>I hereby acknowledge that:</p><ul><li>Order confirmation is contingent upon payment approval, regardless of the payment method chosen (PIX, bank slip, or credit card);</li><li>The items purchased are my sole responsibility, including verification, selection, and use during the event;</li><li>No changes will be accepted after order confirmation, except as provided by the organization’s rules;</li><li>I agree to comply with all rules, deadlines, and guidelines described in the exhibitor manual.</li></ul><p>Finally, I assume full responsibility for the information provided and the services contracted through this shopping cart.</p>', 
        es: event.texts?.cartDeclaration?.es || '<p>Declaro que soy consciente de que:</p><ul><li>La confirmación do pedido está supeditada a la aprobación del pago, independientemente de la forma de pago elegida (PIX, boleto bancario o tarjeta de crédito);</li><li>Los artículos adquiridos son de mi entera responsabilidad, incluyendo su verificación, elección y uso durante el evento;</li><li>No se aceptarán modificaciones tras la confirmación del pedido, salvo según las normas establecidas por la organización;</li><li>Me comprometo a cumplir todas las normas, prazos y directrices descritas en el manual del expositor.</li></ul><p>Por último, asumo toda la responsabilidad por la información facilitada y por los servicios contratados a través de este carrito de la compra.</p>' 
      }
    },
    contrato: {
      locais: event.contrato?.locais || [] as any[],
      tiposMontagem: event.contrato?.tiposMontagem || [] as { name: string, autoFill: boolean, generateProjectRequest?: boolean }[],
      vendedores: event.contrato?.vendedores || [] as { name: string, percentage: string }[]
    },
    forms: event.forms || [] as any[],
    tracking: event.tracking || [] as { id: string, tabId: string, tabLabel: string, userName: string, date: string, time: string, isManual?: boolean, formName?: string }[],
    comunicados: event.comunicados || [] as any[],
    downloads: event.downloads || [] as any[],
    onboarding: event.onboarding || [] as any[],
    menuLayout: event.menuLayout || [] as any[],
    menuCategories: event.menuCategories || ['Geral', 'Espaço', 'Comercial', 'Conta'] as string[],
    tutorial: event.tutorial || {
      isActive: true,
      welcome: {
        pt: "Bem-vindo ao Manual do Expositor! Vamos fazer um breve tour para conhecer as principais funcionalidades.",
        en: "Welcome to the Exhibitor Manual! Let's take a quick tour to get to know the main features.",
        es: "¡Bienvenido al Manual del Expositor! Realicemos un recorrido rápido para conocer las características principales."
      },
      steps: [
        {
          id: 'step-1',
          targetMenu: 'Home',
          pt: "Aqui na Home você tem um resumo geral das suas obrigações, prazos e o status dos seus formulários.",
          en: "Here on Home you have a general summary of your obligations, deadlines, and your forms status.",
          es: "Aquí en la Home tienes un resumen general de tus obligaciones, plazos y el estado de tus formularios."
        },
        {
          id: 'step-2',
          targetMenu: 'Onboarding',
          pt: "No Onboarding, assista aos vídeos e faça o download dos guias rápidos para facilitar a sua participação.",
          en: "In Onboarding, watch the videos and download quick guides to facilitate your participation.",
          es: "En Onboarding, vea los videos y descargue guías rápidas para facilitar su participación."
        },
        {
          id: 'step-3',
          targetMenu: 'Tarefas',
          pt: "Acompanhe as suas tarefas pendentes, veja o seu progresso gamificado e complete as ações requeridas.",
          en: "Track your pending tasks, see your gamified progress, and complete the required actions.",
          es: "Siga sus tareas pendientes, vea su progreso gamificado y complete las acciones requeridas."
        },
        {
          id: 'step-4',
          targetMenu: 'Serviços Oficiais',
          pt: "Consulte e entre em contato direto com os prestadores de serviços recomendados pela organização.",
          en: "Consult and contact directly the service providers recommended by the organization.",
          es: "Consulte y contacte directamente a los proveedores de servicios recomendados por la organización."
        },
        {
          id: 'step-5',
          targetMenu: 'Suporte',
          pt: "Precisa de ajuda? Acesse o Suporte para abrir chamados ou falar diretamente com a organização.",
          en: "Need help? Access Support to open tickets or speak directly with the organization.",
          es: "¿Necesita ayuda? Acceda a Soporte para abrir tickets o hablar directamente con la organización."
        }
      ]
    },
    tasks: event.tasks || [
      { id: 'task-1', title: { pt: 'Preencher formulário de credenciamento', en: 'Fill out credential form', es: 'Completar formulario de acreditación' }, local: '', tipoMontagem: '', language: 'todos', formId: '', isDone: false },
      { id: 'task-2', title: { pt: 'Enviar projeto do estande', en: 'Send stand project design', es: 'Enviar diseño de proyecto de stand' }, local: '', tipoMontagem: '', language: 'todos', formId: '', isDone: false },
      { id: 'task-3', title: { pt: 'Contratar serviços adicionais', en: 'Hire additional services', es: 'Contratar servicios adicionales' }, local: '', tipoMontagem: '', language: 'todos', formId: '', isDone: false }
    ] as any[],
    servicos: event.servicos || [
      {
        id: 'servico-1',
        name: 'Grisorio Catering & Coffee',
        description: 'Serviço de buffet completo e coffee break corporativo para estandes.',
        email: 'thiagogrisorio@gmail.com',
        phone: '11999999999',
        contact: 'Thiago Grisorio',
        logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&h=300&fit=crop'
      }
    ] as any[],
    projetosConfig: event.projetosConfig || [
      { id: 'proj-1', title: 'Projeto Planta Baixa (Mobiliário e Cotas)', allowedTypes: ['PDF', 'DWG'] },
      { id: 'proj-2', title: 'Projeto Elétrico e Hidráulico', allowedTypes: ['PDF'] },
      { id: 'proj-3', title: 'ART / RRT de Montagem (CAU/CREA)', allowedTypes: ['PDF', 'JPEG', 'PNG'] }
    ] as any[]
  });

  const [activeLanguage, setActiveLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [expandedText, setExpandedText] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFormSelector, setShowFormSelector] = useState(false);
  const [duplicatingForm, setDuplicatingForm] = useState<any | null>(null);
  const [duplicatedFormName, setDuplicatedFormName] = useState<string>('');
  const [selectedFormType, setSelectedFormType] = useState<any | null>(null);
  const [showCredentialForm, setShowCredentialForm] = useState(false);
  const [editingCredentialIndex, setEditingCredentialIndex] = useState<number | null>(null);
  
  const [showFeeForm, setShowFeeForm] = useState(false);
  const [editingFeeIndex, setEditingFeeIndex] = useState<number | null>(null);
  const [tempFee, setTempFee] = useState<any>({
    name: { pt: '', en: '', es: '' },
    baseType: '',
    billTo: '',
    blockPrint: null,
    pricings: [{ date: '', valueBrl: '', valueIntl: '' }],
    discountSindiprom: '',
    discountAbrace: '',
    discountTypeSindiprom: '',
    discountTypeAbrace: ''
  });
  
  const [wizardData, setWizardData] = useState({
    name: { pt: '', en: '', es: '' },
    explanationText: { pt: '', en: '', es: '' },
    deadline: '',
    isRequired: null as boolean | null,
    fillFormat: null as 'unico' | 'multiplo' | 'desativado' | null,
    activation: null as 'all' | 'manual' | 'tiposMontagem' | null,
    montagemTypes: [] as string[],
    locations: [] as string[],
    hasFee: null as boolean | null,
    serviceTypes: [] as string[],
    officialAssembler: { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' } as any,
    officialAssemblers: [] as any[],
    credentials: [] as any[],
    fees: [] as any[],
    requiresApproval: 'NÃO' as 'SIM' | 'NÃO',
    products: [] as any[],
    uploadType: 'PDF' as 'PDF' | 'Imagem' | 'Ambos',
    maxWeightMb: '5',
    hasDataFields: null as boolean | null,
    dataFields: [] as any[]
  });

  const [providersList, setProvidersList] = useState<any[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('workspaceProviders') || '[]');
    } catch (e) {
      return [];
    }
  });
  const [showAssemblerSuccess, setShowAssemblerSuccess] = useState(false);

  const [tempCredential, setTempCredential] = useState<any>({
    id: Math.random().toString(36).substr(2, 9),
    name: { pt: '', en: '', es: '' },
    format: null,
    hasMaxLimit: null,
    maxLimit: '',
    perM2: '',
    perStand: '',
    serviceType: '',
    maintenanceLimit: '',
    allowExtra: null,
    pricings: [{ date: '', valueBrl: '', valueIntl: '' }],
    discountSindiprom: '',
    discountAbrace: '',
    discountTypeSindiprom: '',
    discountTypeAbrace: '',
    emailRequired: 'none', // none, optional, required
    positions: []
  });

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductIndex, setEditingProductIndex] = useState<number | null>(null);
  const [tempProduct, setTempProduct] = useState<any>({
    id: Math.random().toString(36).substr(2, 9),
    name: { pt: '', en: '', es: '' },
    isActive: 'sim',
    saleUnit: 'm²',
    saleUnitPt: 'm²',
    saleUnitEn: 'sqm',
    saleUnitEs: 'm²',
    fillMethod: 'Manual - O expositor preenche a quantidade',
    minQty: '',
    maxQty: '',
    payer: 'Expositor',
    individualBilling: 'não, enviar para o carrinho',
    blockCredentialsIfUnpaid: 'não',
    pricings: [{ date: '', valueBrl: '', valueIntl: '' }],
    discountSindiprom: '',
    discountAbrace: '',
    discountTypeSindiprom: '',
    discountTypeAbrace: '',
    autoQtyPerSqmX: '',
    autoQtyPerSqmY: '',
    fixedQty: '',
    roundUpRule: 'always',
    roundUpThreshold: '0'
  });

  const [showNextStepModal, setShowNextStepModal] = useState(false);
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [nextTabToNavigate, setNextTabToNavigate] = useState<string | null>(null);
  const [showAgendaModal, setShowAgendaModal] = useState(false);
  const [tempAgenda, setTempAgenda] = useState({ 
    title: '', 
    startDate: '', 
    endDate: '', 
    startTime: '08:00', 
    endTime: '19:00', 
    color: '#10b981' 
  });
  const [editingAgendaIndex, setEditingAgendaIndex] = useState<number | null>(null);
  const [agendaViewMode, setAgendaViewMode] = useState<'list' | 'calendar'>('calendar');
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [tempOnboarding, setTempOnboarding] = useState<any>({
    title: { pt: '', en: '', es: '' },
    details: { pt: '', en: '', es: '' },
    type: 'video',
    url: { pt: '', en: '', es: '' },
    filters: {
      exhibitor: true,
      provider: false,
      locations: [],
      assemblyTypes: [],
      languages: ['pt', 'en', 'es']
    }
  });
  const [editingOnboardingIndex, setEditingOnboardingIndex] = useState<number | null>(null);

  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [tempAnnouncement, setTempAnnouncement] = useState<any>({
    title: {
      pt: '',
      en: '',
      es: ''
    },
    type: 'html' as 'html' | 'pdf',
    content: {
      pt: '',
      en: '',
      es: ''
    },
    files: {
      pt: null as string | null,
      en: null as string | null,
      es: null as string | null
    },
    sendMode: 'now',
    scheduledDate: '',
    scheduledTime: '',
    filters: {
      exhibitor: true,
      provider: false,
      locations: [],
      assemblyTypes: [],
      languages: ['pt', 'en', 'es']
    }
  });
  const [editingAnnouncementIndex, setEditingAnnouncementIndex] = useState<number | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [tempDownload, setTempDownload] = useState({
    title: { pt: '', en: '', es: '' },
    files: {
      pt: null as string | null,
      en: null as string | null,
      es: null as string | null
    }
  });
  const [editingDownloadIndex, setEditingDownloadIndex] = useState<number | null>(null);
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newProjectConfigTitle, setNewProjectConfigTitle] = useState('');
  const [newProjectConfigTypes, setNewProjectConfigTypes] = useState<string[]>(['PDF']);

  const [selectedCredGroup, setSelectedCredGroup] = useState<string | null>(null);
  const [selectedChosenCargos, setSelectedChosenCargos] = useState<string[]>([]);
  const [selectedAvailableCargos, setSelectedAvailableCargos] = useState<string[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  // Auto scroll down when next items of the form are configured
  useEffect(() => {
    if (activeTab === 'settings-advanced-formularios' && selectedFormType) {
      // Avoid scrolling while typing in input, textarea, or select fields
      const activeEl = document.activeElement;
      if (activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.tagName === 'SELECT' ||
        activeEl.getAttribute('contenteditable') === 'true'
      )) {
        return;
      }

      setTimeout(() => {
        // Re-check just in case they focused on an input during the timeout
        const recheckEl = document.activeElement;
        if (recheckEl && (
          recheckEl.tagName === 'INPUT' || 
          recheckEl.tagName === 'TEXTAREA' || 
          recheckEl.tagName === 'SELECT' ||
          recheckEl.getAttribute('contenteditable') === 'true'
        )) {
          return;
        }

        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: 'smooth'
        });
        
        // Also find any main scrollable content containers and scroll them
        const scrollableContainers = document.querySelectorAll('.overflow-y-auto, main, aside, .custom-scrollbar');
        scrollableContainers.forEach(container => {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
          });
        });
      }, 150);
    }
  }, [
    !!wizardData.name.pt,
    !!wizardData.deadline,
    wizardData.isRequired,
    wizardData.activation,
    wizardData.montagemTypes.length,
    wizardData.locations?.length,
    wizardData.credentials.length,
    wizardData.hasFee,
    wizardData.fees?.length
  ]);

  const translateTextViaGemini = async (text: string, targetLang: 'English' | 'Spanish') => {
    if (!text) return text;
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) return text;
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Translate the following short text/term to ${targetLang}. Return ONLY the translated text, do not include any quotes, markdown, explanation or punctuation: "${text}"`,
      });
      return response.text?.trim().replace(/^["']|["']$/g, '') || text;
    } catch (e) {
      console.error("Gemini translation error:", e);
      return text;
    }
  };

  const handleTranslateWizard = async (lang: 'en' | 'es') => {
    const ptVal = wizardData.name.pt;
    if (!ptVal) return;
    const translated = await translateTextViaGemini(ptVal, lang === 'en' ? 'English' : 'Spanish');
    setWizardData(prev => ({
      ...prev,
      name: { ...prev.name, [lang]: translated }
    }));
  };

  const handleTranslateExplanation = async (lang: 'en' | 'es') => {
    const ptVal = wizardData.explanationText?.pt;
    if (!ptVal) return;
    const translated = await translateTextViaGemini(ptVal, lang === 'en' ? 'English' : 'Spanish');
    setWizardData(prev => ({
      ...prev,
      explanationText: { ...prev.explanationText, [lang]: translated }
    }));
  };

  const handleTranslateTempCredential = async (lang: 'en' | 'es') => {
    const ptVal = tempCredential.name.pt;
    if (!ptVal) return;
    const translated = await translateTextViaGemini(ptVal, lang === 'en' ? 'English' : 'Spanish');
    setTempCredential((prev: any) => ({
      ...prev,
      name: { ...prev.name, [lang]: translated }
    }));
  };

  const handleTranslateTempFee = async (lang: 'en' | 'es') => {
    const ptVal = tempFee.name.pt;
    if (!ptVal) return;
    const translated = await translateTextViaGemini(ptVal, lang === 'en' ? 'English' : 'Spanish');
    setTempFee((prev: any) => ({
      ...prev,
      name: { ...prev.name, [lang]: translated }
    }));
  };

  const handleTranslateTempProduct = async (lang: 'en' | 'es') => {
    const ptVal = tempProduct.name.pt;
    if (!ptVal) return;
    const translated = await translateTextViaGemini(ptVal, lang === 'en' ? 'English' : 'Spanish');
    setTempProduct((prev: any) => ({
      ...prev,
      name: { ...prev.name, [lang]: translated }
    }));
  };

  const handleTranslateDataField = async (index: number, lang: 'en' | 'es') => {
    const ptVal = wizardData.dataFields[index]?.name?.pt;
    if (!ptVal) return;
    const translated = await translateTextViaGemini(ptVal, lang === 'en' ? 'English' : 'Spanish');
    setWizardData((prev: any) => {
      const newDataFields = [...prev.dataFields];
      newDataFields[index] = {
        ...newDataFields[index],
        name: { ...newDataFields[index].name, [lang]: translated }
      };
      return { ...prev, dataFields: newDataFields };
    });
  };

  const handleAnnouncementFileUpload = (e: React.ChangeEvent<HTMLInputElement>, lang: 'pt' | 'en' | 'es') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Por favor, selecione um arquivo PDF.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempAnnouncement(prev => ({
          ...prev,
          files: { ...prev.files, [lang]: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadFileUpload = (e: React.ChangeEvent<HTMLInputElement>, lang: 'pt' | 'en' | 'es') => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        alert('Por favor, selecione um arquivo PDF ou imagem (JPEG/PNG).');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempDownload(prev => ({
          ...prev,
          files: { ...prev.files, [lang]: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePayment = (method: keyof typeof formData.paymentMethods) => {
    setFormData(prev => ({ ...prev, paymentMethods: { ...prev.paymentMethods, [method]: !prev.paymentMethods[method] } }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'desktop' | 'mobile', lang: 'pt' | 'en' | 'es') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          themes: {
            ...prev.themes,
            [type]: { ...prev.themes[type], [lang]: reader.result as string }
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTranslate = (itemId: string, lang: 'en' | 'es') => {
    setFormData(prev => {
      const ptText = (prev.texts[itemId as keyof typeof prev.texts] as any).pt;
      if (!ptText) return prev;
      
      return {
        ...prev,
        texts: {
          ...prev.texts,
          [itemId]: {
            ...(prev.texts[itemId as keyof typeof prev.texts] as any),
            [lang]: ptText
          }
        }
      };
    });
  };

  const buildEventPayload = (data: typeof formData, customTracking?: any[], customAgenda?: any[]) => {
    let finalAgenda = customAgenda || data.agenda;
    if (!customAgenda) {
      const agendaItems = [];
      if (data.assemblyDates.start) {
        agendaItems.push({ id: 'assembly', title: 'Montagem', start: data.assemblyDates.start, end: data.assemblyDates.end, type: 'assembly' });
      }
      if (data.decorationDates.start) {
        agendaItems.push({ id: 'decoration', title: 'Decoração', start: data.decorationDates.start, end: data.decorationDates.end, type: 'decoration' });
      }
      if (data.eventDates.start) {
        agendaItems.push({ id: 'realization', title: 'Realização do Evento', start: data.eventDates.start, end: data.eventDates.end, type: 'realization' });
      }
      if (data.disassemblyDates.start) {
        agendaItems.push({ id: 'disassembly', title: 'Desmontagem', start: data.disassemblyDates.start, end: data.disassemblyDates.end, type: 'disassembly' });
      }
      const manualItems = data.agenda.filter(item => item.type === 'manual');
      const generatedAgenda = [...agendaItems, ...manualItems];
      finalAgenda = generatedAgenda.length > 0 ? generatedAgenda : data.agenda;
    }

    return {
      ...event,
      title: data.name,
      startDate: data.startDate,
      endDate: data.endDate,
      eventDates: data.eventDates,
      assemblyDates: data.assemblyDates,
      decorationDates: data.decorationDates,
      disassemblyDates: data.disassemblyDates,
      agenda: finalAgenda,
      location: data.location,
      deactivationMessage: data.deactivationMessage,
      manualAccessDates: data.manualAccessDates || { start: '', end: '' },
      ccEmails: data.ccEmails,
      enableCC: data.enableCC,
      paymentMethods: data.paymentMethods,
      financial: data.financial,
      themes: data.themes,
      texts: data.texts,
      contrato: data.contrato,
      tracking: customTracking || data.tracking,
      forms: data.forms,
      comunicados: data.comunicados,
      downloads: data.downloads,
      onboarding: data.onboarding,
      menuLayout: data.menuLayout,
      menuCategories: data.menuCategories,
      tutorial: data.tutorial,
      tasks: data.tasks,
      servicos: data.servicos,
      projetosConfig: data.projetosConfig || [
        { id: 'proj-1', title: 'Projeto Planta Baixa (Mobiliário e Cotas)', allowedTypes: ['PDF', 'DWG'] },
        { id: 'proj-2', title: 'Projeto Elétrico e Hidráulico', allowedTypes: ['PDF'] },
        { id: 'proj-3', title: 'ART / RRT de Montagem (CAU/CREA)', allowedTypes: ['PDF', 'JPEG', 'PNG'] }
      ]
    };
  };

  const handleSave = () => {
    const now = new Date();
    const currentTabLabel = [
      { id: 'settings-basic-iniciais', label: 'Iniciais' },
      { id: 'settings-basic-temas', label: 'Temas e Imagens' },
      { id: 'settings-basic-textos', label: 'Textos' },
      { id: 'settings-basic-contrato', label: 'Itens para contrato' },
      { id: 'settings-advanced-formularios', label: 'Formulários / Credenciais' },
      { id: 'settings-advanced-comunicados', label: 'Notificações' },
      { id: 'settings-advanced-downloads', label: 'Downloads' },
      { id: 'settings-advanced-agenda', label: 'Agenda' },
      { id: 'settings-advanced-modelos', label: 'Modelos de Credenciais' },
      { id: 'settings-advanced-cargos', label: 'Cargos de Credenciais' },
      { id: 'settings-advanced-onboarding', label: 'Onboarding' },
      { id: 'settings-advanced-layout', label: 'Layout do Menu' },
      { id: 'settings-advanced-tutorial', label: 'Configuração do Tutorial' },
      { id: 'settings-advanced-tarefas', label: 'Tarefas' },
      { id: 'settings-advanced-servicos', label: 'Serviços Oficiais' },
      { id: 'settings-advanced-projetos', label: 'Projetos' }
    ].find(t => t.id === activeTab)?.label || 'Configuração';

    const logEntry = {
      id: Math.random().toString(36).substr(2, 9),
      tabId: activeTab,
      tabLabel: currentTabLabel,
      userName: user?.name || 'Sistema',
      date: now.toLocaleDateString('pt-BR'),
      time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    const updatedTracking = [logEntry, ...formData.tracking];
    
    // Update local state first
    setFormData(prev => ({
      ...prev,
      tracking: updatedTracking
    }));

    onUpdateEvent(buildEventPayload(formData, updatedTracking));

    setShowSuccess(true);
  };

  const handleNextStep = (nextTab: string) => {
    handleSave();
    setNextTabToNavigate(nextTab);
    setShowNextStepModal(true);
  };

  const handleSaveAndRedirect = () => {
    handleSave();
    setShowRedirectModal(true);
  };

  const renderThemesSettings = () => {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
        {/* Essential Note */}
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3 text-blue-800 shadow-sm">
          <Info className="shrink-0 mt-0.5" size={20} />
          <p className="text-sm font-medium leading-relaxed">
            Essas configurações são essenciais para o seu evento. Porém, caso não tenha essas informações, avance e configure esses itens em outro momento.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-10">
          {/* Desktop Version */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <LayoutGrid className="text-emerald-500" /> Escolha as imagens para versão Desktop
              </h3>
              {formData.themes.desktop.pt && <Check className="text-emerald-500" size={20} />}
            </div>
            
            <div className="space-y-8">
              {(['pt', 'en', 'es'] as const).map(lang => (
                <div key={lang} className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 uppercase flex items-center gap-2">
                    <span className={cn(
                      "w-6 h-6 rounded flex items-center justify-center text-[10px] text-white",
                      lang === 'pt' ? "bg-emerald-500" : lang === 'en' ? "bg-blue-900" : "bg-red-600"
                    )}>
                      {lang.toUpperCase()}
                    </span>
                    {lang === 'pt' ? 'Português' : lang === 'en' ? 'Inglês' : 'Espanhol'}
                  </label>
                  
                  <div 
                    onClick={() => document.getElementById(`upload-desktop-${lang}`)?.click()}
                    className="group relative aspect-[6/1] bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all cursor-pointer flex flex-col items-center justify-center text-center p-8 overflow-hidden"
                  >
                    <input 
                      id={`upload-desktop-${lang}`}
                      type="file" 
                      accept="image/*"
                      className="hidden" 
                      onChange={(e) => handleImageUpload(e, 'desktop', lang)}
                    />
                    
                    {formData.themes.desktop[lang] ? (
                      <>
                        <img src={formData.themes.desktop[lang]} alt="Preview" className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <p className="text-white font-bold flex items-center gap-2">
                            <Download size={20} /> Alterar imagem
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                          <Download className="text-emerald-500" size={28} />
                        </div>
                        <div>
                          <p className="text-slate-900 font-bold">Clique aqui para o upload da imagem</p>
                          <p className="text-xs text-slate-400 mt-1 font-medium">Dimensões recomendadas: 1920 x 320 pxls</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Mobile Version */}
          <section className="space-y-6 border-t border-slate-100 pt-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <LayoutGrid className="text-emerald-500" /> Escolha as imagens para versão Mobile
              </h3>
              {formData.themes.mobile.pt && <Check className="text-emerald-500" size={20} />}
            </div>
            
            <div className="space-y-8">
              {(['pt', 'en', 'es'] as const).map(lang => (
                <div key={lang} className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 uppercase flex items-center gap-2">
                    <span className={cn(
                      "w-6 h-6 rounded flex items-center justify-center text-[10px] text-white",
                      lang === 'pt' ? "bg-emerald-500" : lang === 'en' ? "bg-blue-900" : "bg-red-600"
                    )}>
                      {lang.toUpperCase()}
                    </span>
                    {lang === 'pt' ? 'Português' : lang === 'en' ? 'Inglês' : 'Espanhol'}
                  </label>
                  
                  <div 
                    onClick={() => document.getElementById(`upload-mobile-${lang}`)?.click()}
                    className="group relative aspect-[65/22] bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all cursor-pointer flex flex-col items-center justify-center text-center p-8 overflow-hidden"
                  >
                    <input 
                      id={`upload-mobile-${lang}`}
                      type="file" 
                      accept="image/*"
                      className="hidden" 
                      onChange={(e) => handleImageUpload(e, 'mobile', lang)}
                    />
                    
                    {formData.themes.mobile[lang] ? (
                      <>
                        <img src={formData.themes.mobile[lang]} alt="Preview" className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <p className="text-white font-bold flex items-center gap-2">
                            <Download size={20} /> Alterar imagem
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-3">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                          <Download className="text-emerald-500" size={28} />
                        </div>
                        <div>
                          <p className="text-slate-900 font-bold">Clique aqui para o upload da imagem</p>
                          <p className="text-xs text-slate-400 mt-1 font-medium">Dimensões recomendadas: 650 x 220 pxls</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Colors */}
          <section className="space-y-6 border-t border-slate-100 pt-8">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Settings className="text-emerald-500" /> Defina as cores padrão do seu manual
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700">Cor de fundo (HTML)</label>
                <div className="flex gap-3">
                  <input 
                    type="color" 
                    value={formData.themes.colors.background}
                    onChange={(e) => setFormData({
                      ...formData,
                      themes: {
                        ...formData.themes,
                        colors: { ...formData.themes.colors, background: e.target.value }
                      }
                    })}
                    className="w-14 h-14 rounded-xl cursor-pointer border-none p-0 overflow-hidden"
                  />
                  <input 
                    type="text" 
                    value={formData.themes.colors.background}
                    onChange={(e) => setFormData({
                      ...formData,
                      themes: {
                        ...formData.themes,
                        colors: { ...formData.themes.colors, background: e.target.value }
                      }
                    })}
                    className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-sm uppercase"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700">Cor de Fonte (HTML)</label>
                <div className="flex gap-3">
                  <input 
                    type="color" 
                    value={formData.themes.colors.font}
                    onChange={(e) => setFormData({
                      ...formData,
                      themes: {
                        ...formData.themes,
                        colors: { ...formData.themes.colors, font: e.target.value }
                      }
                    })}
                    className="w-14 h-14 rounded-xl cursor-pointer border-none p-0 overflow-hidden"
                  />
                  <input 
                    type="text" 
                    value={formData.themes.colors.font}
                    onChange={(e) => setFormData({
                      ...formData,
                      themes: {
                        ...formData.themes,
                        colors: { ...formData.themes.colors, font: e.target.value }
                      }
                    })}
                    className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-sm uppercase"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="flex gap-4 pt-4">
            <button 
              onClick={() => setActiveTab('settings-basic-iniciais')}
              className="px-8 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-colors"
            >
              Voltar: Iniciais
            </button>
            <button 
              onClick={handleSaveAndRedirect}
              className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg active:scale-[0.98]"
            >
              Salvar Alterações
            </button>
            <button 
              onClick={() => handleNextStep('settings-basic-textos')}
              className="px-8 py-4 bg-[#00D26A] text-white rounded-2xl font-bold hover:bg-[#00B85C] transition-colors shadow-lg shadow-emerald-500/20"
            >
              Próximo Passo: Textos
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderTextsSettings = () => {
    const textItems = [
      { id: 'acceptance', title: 'Termo de aceite do primeiro login' },
      { id: 'cartDeclaration', title: 'Declaração do carrinho de compras' },
    ];

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl">
        {/* Essential Note */}
        <div className="space-y-3">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3 text-blue-800 shadow-sm">
            <Info className="shrink-0 mt-0.5" size={20} />
            <p className="text-sm font-medium leading-relaxed">
              Essas configurações são essenciais para o seu evento. Porém, caso não tenha essas informações, avance e configure esses itens em outro momento.
            </p>
          </div>
          <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-start gap-3 text-orange-800 shadow-sm">
            <Info className="shrink-0 mt-0.5" size={20} />
            <p className="text-sm font-medium leading-relaxed">
              Já deixamos uma configuração de textos padrão para você, mas fique à vontade para alterar como preferir.
            </p>
          </div>
        </div>

        {textItems.map(item => (
          <div key={item.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <button 
              onClick={() => setExpandedText(expandedText === item.id ? null : item.id)}
              className="w-full p-6 flex items-center justify-between hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  {(formData.texts[item.id as keyof typeof formData.texts] as any).pt && <Check className="text-emerald-500" size={18} />}
                </div>
                <div className="flex gap-1">
                  {(['pt', 'en', 'es'] as const).map(lang => (
                    <span 
                      key={lang} 
                      className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                        (formData.texts[item.id as keyof typeof formData.texts] as any)[lang]
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      )}
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
              <ChevronRight className={cn("text-slate-400 transition-transform", expandedText === item.id && "rotate-90")} />
            </button>

            <AnimatePresence>
              {expandedText === item.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden border-t border-slate-50"
                >
                  <div className="p-8 space-y-8">
                    {(['pt', 'en', 'es'] as const).map(lang => (
                      <div key={lang} className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white",
                              lang === 'pt' ? "bg-emerald-500" : lang === 'en' ? "bg-blue-900" : "bg-red-600"
                            )}>
                              {lang.toUpperCase()}
                            </span>
                            {lang !== 'pt' && (
                              <button 
                                onClick={() => handleTranslate(item.id, lang)}
                                className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                              >
                                <FileText size={12} /> Traduzir do português
                              </button>
                            )}
                          </div>
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                            (formData.texts[item.id as keyof typeof formData.texts] as any)[lang]
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-slate-100 text-slate-400"
                          )}>
                            {(formData.texts[item.id as keyof typeof formData.texts] as any)[lang] ? 'Preenchido' : 'Não Preenchido'}
                          </span>
                        </div>
                        
                        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                          <QuillEditor 
                            value={(formData.texts[item.id as keyof typeof formData.texts] as any)[lang]}
                            onChange={(val) => setFormData(prev => ({
                              ...prev,
                              texts: {
                                ...prev.texts,
                                [item.id]: {
                                  ...(prev.texts[item.id as keyof typeof prev.texts] as any),
                                  [lang]: val
                                }
                              }
                            }))}
                            className="min-h-[200px]"
                          />
                        </div>
                      </div>
                    ))}
                    
                    <div className="flex justify-between gap-3 pt-4">
                      <button 
                        onClick={() => setExpandedText(null)}
                        className="px-6 py-3 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Cancelar
                      </button>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => setExpandedText(null)}
                          className="bg-[#00D26A] hover:bg-[#00B85C] text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-500/20"
                        >
                          Salvar
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        <div className="flex justify-between pt-8">
          <button 
            onClick={() => setActiveTab('settings-basic-temas')}
            className="px-8 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-colors"
          >
            Voltar: Temas e Imagens
          </button>
          <div className="flex gap-4">
            <button 
              onClick={handleSaveAndRedirect}
              className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-[0.98]"
            >
              Salvar Alterações
            </button>
            <button 
              onClick={() => handleNextStep('settings-basic-contrato')}
              className="px-8 py-4 bg-[#00D26A] text-white rounded-2xl font-bold hover:bg-[#00B85C] transition-colors shadow-lg shadow-emerald-500/20"
            >
              Próximo Passo: Itens para contrato
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderContratoSettings = () => {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-10">
          {/* Locais de Montagem */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="text-emerald-500" /> Locais de montagem do evento
              </h3>
              {formData.contrato.locais.length > 0 && <Check className="text-emerald-500" size={20} />}
            </div>
            
            <p className="text-sm text-slate-500">
              Insira o local do evento ou os locais internos do seu evento caso queira separar isso por contrato.
            </p>

            <div className="space-y-4">
              {formData.contrato.locais.map((local, index) => {
                const localVal = typeof local === 'string' ? local : (local.name || '');
                const generateProjectRequest = typeof local === 'string' ? false : !!local.generateProjectRequest;
                return (
                  <div key={index} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-4">
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={localVal} 
                        onChange={(e) => {
                          const newLocais = [...formData.contrato.locais];
                          if (typeof local === 'string') {
                            newLocais[index] = { name: e.target.value, generateProjectRequest };
                          } else {
                            newLocais[index] = { ...local, name: e.target.value };
                          }
                          setFormData({...formData, contrato: {...formData.contrato, locais: newLocais}});
                        }}
                        className="flex-1 p-4 bg-white border border-slate-100 rounded-2xl outline-none text-slate-800 font-medium"
                        placeholder="Nome do local"
                      />
                      <button 
                        onClick={() => {
                          const newLocais = formData.contrato.locais.filter((_, i) => i !== index);
                          setFormData({...formData, contrato: {...formData.contrato, locais: newLocais}});
                        }}
                        className="p-4 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => {
                          const newLocais = [...formData.contrato.locais];
                          if (typeof local === 'string') {
                            newLocais[index] = { name: local, generateProjectRequest: !generateProjectRequest };
                          } else {
                            newLocais[index] = { ...local, generateProjectRequest: !generateProjectRequest };
                          }
                          setFormData({...formData, contrato: {...formData.contrato, locais: newLocais}});
                        }}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          generateProjectRequest ? "bg-emerald-500" : "bg-slate-200"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform",
                          generateProjectRequest && "translate-x-6"
                        )} />
                      </button>
                      <span className="text-sm font-bold text-slate-700">
                        Gerar solicitação de projeto (verificar se módulo de projetos está contratado e ativo): {generateProjectRequest ? 'Sim' : 'Não'}
                      </span>
                    </div>
                  </div>
                );
              })}
              <button 
                onClick={() => setFormData({...formData, contrato: {...formData.contrato, locais: [...formData.contrato.locais, { name: '', generateProjectRequest: false }]}})}
                className="flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-colors"
              >
                <PlusCircle size={20} /> Inserir local
              </button>
            </div>
          </section>

          {/* Tipos de Montagem */}
          <section className="space-y-6 border-t border-slate-100 pt-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="text-emerald-500" /> Tipos de montagem
              </h3>
              {formData.contrato.tiposMontagem.length > 0 && <Check className="text-emerald-500" size={20} />}
            </div>

            <p className="text-sm text-slate-500">
              Insira os tipos de montagem que serão aplicados aos contratos. Você também deve definir se o tipo de montagem inserido será preenchido automaticamente por prestadores oficiais determinados no evento e gerará as respectivas cobranças automaticamente.
            </p>

            <div className="space-y-4">
              {formData.contrato.tiposMontagem.map((tipo, index) => (
                <div key={index} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={tipo.name} 
                      onChange={(e) => {
                        const newTipos = [...formData.contrato.tiposMontagem];
                        newTipos[index] = { ...newTipos[index], name: e.target.value };
                        setFormData({...formData, contrato: {...formData.contrato, tiposMontagem: newTipos}});
                      }}
                      className="flex-1 p-4 bg-white border border-slate-100 rounded-2xl outline-none"
                      placeholder="Nome do tipo de montagem"
                    />
                    <button 
                      onClick={() => {
                        const newTipos = formData.contrato.tiposMontagem.filter((_, i) => i !== index);
                        setFormData({...formData, contrato: {...formData.contrato, tiposMontagem: newTipos}});
                      }}
                      className="p-4 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <div className="flex flex-col gap-3 pt-2">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => {
                          const newTipos = [...formData.contrato.tiposMontagem];
                          newTipos[index] = { ...newTipos[index], autoFill: !newTipos[index].autoFill };
                          setFormData({...formData, contrato: {...formData.contrato, tiposMontagem: newTipos}});
                        }}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          tipo.autoFill ? "bg-emerald-500" : "bg-slate-200"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform",
                          tipo.autoFill && "translate-x-6"
                        )} />
                      </button>
                      <span className="text-sm font-bold text-slate-700">Ativar preenchimentos automáticos</span>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button 
                        onClick={() => {
                          const newTipos = [...formData.contrato.tiposMontagem];
                          newTipos[index] = { ...newTipos[index], generateProjectRequest: !newTipos[index].generateProjectRequest };
                          setFormData({...formData, contrato: {...formData.contrato, tiposMontagem: newTipos}});
                        }}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          tipo.generateProjectRequest ? "bg-emerald-500" : "bg-slate-200"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform",
                          tipo.generateProjectRequest && "translate-x-6"
                        )} />
                      </button>
                      <span className="text-sm font-bold text-slate-700">
                        Gerar solicitação de projeto (verificar se módulo de projetos está contratado e ativo): {tipo.generateProjectRequest ? 'Sim' : 'Não'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setFormData({...formData, contrato: {...formData.contrato, tiposMontagem: [...formData.contrato.tiposMontagem, { name: '', autoFill: false, generateProjectRequest: false }]}})}
                className="flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-colors"
              >
                <PlusCircle size={20} /> Inserir Tipo de montagem
              </button>
            </div>
          </section>

          {/* Vendedores */}
          <section className="space-y-6 border-t border-slate-100 pt-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="text-emerald-500" /> Vendedores
              </h3>
              {formData.contrato.vendedores.length > 0 && <Check className="text-emerald-500" size={20} />}
            </div>

            <p className="text-sm text-slate-500">
              Insira os nomes dos vendedores do seu evento para ter o controle de cada contrato vendido.
            </p>

            <div className="space-y-4">
              {formData.contrato.vendedores.map((vendedor, index) => (
                <div key={index} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={vendedor.name} 
                      onChange={(e) => {
                        const newVendedores = [...formData.contrato.vendedores];
                        newVendedores[index] = { ...newVendedores[index], name: e.target.value };
                        setFormData({...formData, contrato: {...formData.contrato, vendedores: newVendedores}});
                      }}
                      className="flex-1 p-4 bg-white border border-slate-100 rounded-2xl outline-none"
                      placeholder="Nome do vendedor"
                    />
                    <button 
                      onClick={() => {
                        const newVendedores = formData.contrato.vendedores.filter((_, i) => i !== index);
                        setFormData({...formData, contrato: {...formData.contrato, vendedores: newVendedores}});
                      }}
                      className="p-4 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Porcentagem do vendedor sobre contrato (%)</label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number" 
                        value={vendedor.percentage} 
                        onChange={(e) => {
                          const newVendedores = [...formData.contrato.vendedores];
                          newVendedores[index] = { ...newVendedores[index], percentage: e.target.value };
                          setFormData({...formData, contrato: {...formData.contrato, vendedores: newVendedores}});
                        }}
                        className="w-32 p-4 bg-white border border-slate-100 rounded-2xl outline-none"
                        placeholder="0"
                      />
                      <p className="text-xs text-slate-500 italic">
                        Se você inserir uma porcentagem, o sistema fará o cálculo automático por contrato vendido. Isso estará pronto para você no relatório.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setFormData({...formData, contrato: {...formData.contrato, vendedores: [...formData.contrato.vendedores, { name: '', percentage: '' }]}})}
                className="flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-colors"
              >
                <PlusCircle size={20} /> Incluir vendedor
              </button>
            </div>
          </section>

          <div className="flex gap-4 pt-4">
            <button 
              onClick={() => setActiveTab('settings-basic-textos')}
              className="px-8 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-colors"
            >
              Voltar: Textos
            </button>
            <button 
              onClick={handleSaveAndRedirect}
              className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg active:scale-[0.98]"
            >
              Finalizar configurações básicas
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderTrackingSettings = () => {
    const basicSteps = [
      { id: 'settings-basic-iniciais', label: 'Iniciais', key: 'name' },
      { id: 'settings-basic-temas', label: 'Temas e Imagens', key: 'themes' },
      { id: 'settings-basic-textos', label: 'Textos', key: 'texts' },
      { id: 'settings-basic-contrato', label: 'Itens para contrato', key: 'contrato' },
    ];

    const advancedSteps = [
      { id: 'settings-advanced-cargos', label: 'Cargos de Credenciais' },
      { id: 'settings-advanced-comunicados', label: 'Notificações' },
      { id: 'settings-advanced-downloads', label: 'Downloads' },
      { id: 'settings-advanced-agenda', label: 'Agenda' },
      { id: 'settings-advanced-modelos', label: 'Modelos de Credenciais' },
      { id: 'settings-advanced-onboarding', label: 'Onboarding' },
      { id: 'settings-advanced-layout', label: 'Layout do Menu' },
      { id: 'settings-advanced-tutorial', label: 'Configuração do Tutorial' },
      { id: 'settings-advanced-tarefas', label: 'Tarefas' },
      { id: 'settings-advanced-servicos', label: 'Serviços Oficiais' },
      { id: 'settings-advanced-projetos', label: 'Projetos' },
    ];

    const isDone = (stepId: string) => {
      const hasTracking = formData.tracking.some(t => t.tabId === stepId);
      if (hasTracking) return true;

      // Check specific data arrays
      if (stepId === 'settings-advanced-comunicados') return formData.comunicados.length > 0;
      if (stepId === 'settings-advanced-downloads') return formData.downloads.length > 0;
      if (stepId === 'settings-advanced-agenda') return formData.agenda.length > 0;
      if (stepId === 'settings-advanced-onboarding') return formData.onboarding?.length > 0;
      if (stepId === 'settings-advanced-layout') return formData.menuLayout?.length > 0;
      if (stepId === 'settings-advanced-cargos') return formData.forms.some((f: any) => (f.credentials || []).some((c: any) => c.positions && c.positions.length > 0));
      if (stepId === 'settings-advanced-tutorial') return formData.tutorial?.isActive === true;
      if (stepId === 'settings-advanced-tarefas') return formData.tasks?.length > 0;
      if (stepId === 'settings-advanced-servicos') return formData.servicos?.length > 0;

      return false;
    };
    
    const handleExportPDF = () => {
      const doc = new jsPDF();
      
      doc.setFontSize(22);
      doc.text("Acompanhamento de Configurações", 14, 20);
      doc.setFontSize(12);
      doc.text(`Evento: ${formData.name}`, 14, 30);
      doc.text(`Exportado em: ${new Date().toLocaleString('pt-BR')}`, 14, 37);

      const tableData = formData.tracking.map(t => [
        t.tabLabel,
        t.formName || '-',
        t.userName,
        `${t.date} ${t.time}`
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Configuração', 'Formulário', 'Usuário', 'Data/Hora']],
        body: tableData,
        headStyles: { fillColor: '#00D26A' }
      });

      doc.save(`acompanhamento-${formData.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    };

    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Acompanhamento do Evento</h2>
            <p className="text-slate-500">Resumo de todas as etapas configuradas no manual</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                const slug = formData.name.toLowerCase().replace(/\s+/g, '-');
                window.open(`/portal/${slug}`, '_blank');
              }}
              className="flex items-center gap-2 bg-white text-slate-700 px-6 py-3 rounded-2xl font-bold border border-slate-200 hover:bg-slate-50 transition-all shadow-sm"
            >
              <ExternalLink size={18} /> Link do Portal
            </button>
            <button 
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
            >
              <Download size={18} /> Exportar acompanhamento
            </button>
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-emerald-900 flex items-center gap-2 mb-1">
              <Link size={18} /> Link de Acesso do Expositor
            </h3>
            <p className="text-emerald-700 text-sm">Este é o link exclusivo do portal para os expositores deste evento.</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-emerald-200">
            <code className="text-sm text-slate-600">
              {window.location.origin}{import.meta.env.BASE_URL}portal/{formData.name.toLowerCase().replace(/\s+/g, '-')}
            </code>
            <button 
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
              onClick={() => {
                const link = `${window.location.origin}${import.meta.env.BASE_URL}portal/${formData.name.toLowerCase().replace(/\s+/g, '-')}`;
                navigator.clipboard.writeText(link);
                alert('Link copiado!');
              }}
            >
              <Copy size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Timeline of changes */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="text-emerald-500" /> Histórico de Alterações
            </h3>
            
            <div className="space-y-4">
              {formData.tracking.length > 0 ? (
                formData.tracking.map((entry) => (
                  <div key={entry.id} className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0">
                      <Settings size={18} className="text-slate-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-slate-900 text-sm">{entry.tabLabel}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{entry.date} - {entry.time}</p>
                      </div>
                      {entry.formName && (
                        <p className="text-xs text-emerald-600 font-medium mt-1">Formulário: {entry.formName}</p>
                      )}
                      <p className="text-xs text-slate-500 mt-1">Usuário: <span className="font-semibold text-slate-800">{entry.userName}</span></p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-400 font-medium">Nenhuma alteração registrada ainda.</p>
                </div>
              )}
            </div>
          </div>

          {/* Status checklist */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="text-emerald-500" /> Status do Manual
              </h3>

              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Configurações Básicas</h4>
                  <div className="space-y-3">
                    {basicSteps.map(step => {
                      const isDefaultDone = step.id === 'settings-basic-textos';
                      const done = isDefaultDone || isDone(step.id);
                      const latest = formData.tracking.find(t => t.tabId === step.id);
                      return (
                        <div key={step.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", done ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600")}>
                              {done ? <Check size={14} /> : <X size={14} />}
                            </div>
                            <div>
                              <p className={cn("text-xs font-bold", done ? "text-slate-900" : "text-red-600")}>{step.label}</p>
                              {isDefaultDone ? (
                                <p className="text-[10px] text-emerald-500 font-medium">Preenchido por padrão</p>
                              ) : done && latest ? (
                                <p className="text-[10px] text-slate-400">{latest.userName} • {latest.date} {latest.time}</p>
                              ) : !done ? (
                                <p className="text-[10px] text-red-400">Pendente de configuração</p>
                              ) : null}
                            </div>
                          </div>
                          <button 
                            onClick={() => setActiveTab(step.id)}
                            className={cn("text-[10px] font-bold px-3 py-1 rounded-lg transition-all", done ? "bg-slate-200 text-slate-500 hover:bg-slate-300" : "bg-red-500 text-white hover:bg-red-600")}
                          >
                            {done ? 'Revisar' : 'Configurar'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Configurações Avançadas</h4>
                  <div className="space-y-3">
                    {/* Forms is special */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", formData.forms.length > 0 ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600")}>
                          {formData.forms.length > 0 ? <Check size={14} /> : <X size={14} />}
                        </div>
                        <div>
                          <p className={cn("text-xs font-bold", formData.forms.length > 0 ? "text-slate-900" : "text-red-600")}>Formulários / Credenciais</p>
                          {formData.forms.length > 0 ? (
                            <div className="space-y-1 mt-1">
                              {formData.forms.slice(0, 3).map((f: any) => (
                                <p key={f.id} className="text-[10px] text-slate-400">• {f.name.pt}</p>
                              ))}
                              {formData.forms.length > 3 && <p className="text-[10px] text-slate-400">• E mais {formData.forms.length - 3}...</p>}
                            </div>
                          ) : (
                            <p className="text-[10px] text-red-400">Nenhum formulário cadastrado</p>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveTab('settings-advanced-formularios')}
                        className={cn("text-[10px] font-bold px-3 py-1 rounded-lg transition-all", formData.forms.length > 0 ? "bg-slate-200 text-slate-500 hover:bg-slate-300" : "bg-red-500 text-white hover:bg-red-600")}
                      >
                        {formData.forms.length > 0 ? 'Ver todos' : 'Configurar'}
                      </button>
                    </div>

                    {advancedSteps.map(step => {
                      const isDefaultDone = step.id === 'settings-advanced-agenda';
                      const done = isDefaultDone || isDone(step.id);
                      const latest = formData.tracking.find(t => t.tabId === step.id);
                      return (
                        <div key={step.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", done ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600")}>
                              {done ? <Check size={14} /> : <X size={14} />}
                            </div>
                            <div>
                              <p className={cn("text-xs font-bold", done ? "text-slate-900" : "text-red-600")}>{step.label}</p>
                              {isDefaultDone ? (
                                <p className="text-[10px] text-emerald-500 font-medium">Preenchido por padrão</p>
                              ) : done ? (
                                <div className="space-y-0.5">
                                  {latest ? (
                                    <p className="text-[10px] text-slate-400">{latest.userName} • {latest.date} {latest.time}</p>
                                  ) : (
                                    <p className="text-[10px] text-slate-400">Configurado</p>
                                  )}
                                  {step.id === 'settings-advanced-comunicados' && formData.comunicados.length > 0 && (
                                    <div className="flex flex-wrap gap-x-2">
                                      {formData.comunicados.slice(0, 2).map((c: any, i: number) => (
                                        <p key={i} className="text-[10px] text-slate-400 font-medium">• {c.title.pt}</p>
                                      ))}
                                      {formData.comunicados.length > 2 && <p className="text-[10px] text-slate-400">• +{formData.comunicados.length - 2}</p>}
                                    </div>
                                  )}
                                  {step.id === 'settings-advanced-downloads' && formData.downloads.length > 0 && (
                                    <div className="flex flex-wrap gap-x-2">
                                      {formData.downloads.slice(0, 2).map((d: any, i: number) => (
                                        <p key={i} className="text-[10px] text-slate-400 font-medium">• {d.title.pt}</p>
                                      ))}
                                      {formData.downloads.length > 2 && <p className="text-[10px] text-slate-400">• +{formData.downloads.length - 2}</p>}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <p className="text-[10px] text-red-400">Pendente de configuração</p>
                              )}
                            </div>
                          </div>
                          <button 
                            onClick={() => setActiveTab(step.id)}
                            className={cn("text-[10px] font-bold px-3 py-1 rounded-lg transition-all", done ? "bg-slate-200 text-slate-500 hover:bg-slate-300" : "bg-red-500 text-white hover:bg-red-600")}
                          >
                            {done ? 'Revisar' : 'Configurar'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-center pt-4">
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-3xl font-bold text-lg hover:bg-slate-800 transition-all shadow-2xl hover:scale-[1.02] active:scale-[0.98]"
          >
            <Download size={24} /> Exportar acompanhamento
          </button>
        </div>
      </div>
    );
  };

  const renderBasicSettings = () => {
    if (activeTab === 'settings-basic-temas') return renderThemesSettings();
    if (activeTab === 'settings-basic-textos') return renderTextsSettings();
    if (activeTab === 'settings-basic-contrato') return renderContratoSettings();
    if (activeTab === 'settings-basic-iniciais') {
      return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-10">
            {/* Step 1: Nome */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="text-emerald-500" /> Nome do evento
                </h3>
                {formData.name && <Check className="text-emerald-500" size={20} />}
              </div>
              <input 
                type="text" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20" 
                placeholder="Nome do evento" 
              />
              <p className="text-sm text-slate-500">Link: <span className="font-mono text-emerald-600">manual.euvou.net.br/{formData.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}</span></p>
            </section>

            {/* Step 2: Email */}
            <section className="space-y-4 border-t border-slate-100 pt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Mail className="text-emerald-500" /> E-mail do evento
                </h3>
                <Check className="text-emerald-500" size={20} />
              </div>
              <p className="text-sm text-slate-500">Esse será o email padrão para disparos do seu evento:</p>
              <p className="text-slate-600 font-medium">
                <span className="font-mono bg-slate-100 px-2 py-1 rounded">{formData.name ? formData.name.toLowerCase().replace(/\s+/g, '-') : 'nome-do-evento'}@euvou.net.br</span>
              </p>
              <p className="text-sm text-slate-500">Você quer receber uma cópia? (Opcional)</p>
              
              <div className="space-y-2">
                <p className="text-sm text-slate-500 italic">Adicione os e-mails que receberão cópia das comunicações.</p>
                <input 
                  type="email" 
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20" 
                  placeholder="Pressione Enter para adicionar um e-mail" 
                  onKeyDown={(e) => { 
                    if (e.key === 'Enter' && e.currentTarget.value) { 
                      e.preventDefault();
                      setFormData({...formData, ccEmails: [...formData.ccEmails, e.currentTarget.value]}); 
                      e.currentTarget.value = ''; 
                    } 
                  }} 
                />
                <div className="flex gap-2 flex-wrap mt-2">
                  {formData.ccEmails.map((email, i) => (
                    <span key={i} className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full flex items-center gap-2 text-sm">
                      {email} 
                      <button onClick={() => setFormData({...formData, ccEmails: formData.ccEmails.filter((_, idx) => idx !== i)})}>×</button>
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Step 3: Datas */}
            <section className="space-y-6 border-t border-slate-100 pt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="text-emerald-500" /> Datas e Local
                </h3>
                {formData.eventDates.start && formData.eventDates.end && formData.location && <Check className="text-emerald-500" size={20} />}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {/* Realização */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data Inicial de realização</label>
                  <input 
                    type="datetime-local" 
                    value={formData.eventDates.start} 
                    onChange={(e) => setFormData({...formData, eventDates: {...formData.eventDates, start: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data final de realização do evento</label>
                  <input 
                    type="datetime-local" 
                    value={formData.eventDates.end} 
                    onChange={(e) => setFormData({...formData, eventDates: {...formData.eventDates, end: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>

                {/* Montagem */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data inicial da montagem</label>
                  <input 
                    type="datetime-local" 
                    value={formData.assemblyDates.start} 
                    onChange={(e) => setFormData({...formData, assemblyDates: {...formData.assemblyDates, start: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data final da montagem</label>
                  <input 
                    type="datetime-local" 
                    value={formData.assemblyDates.end} 
                    onChange={(e) => setFormData({...formData, assemblyDates: {...formData.assemblyDates, end: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>

                {/* Decoração */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data inicial de decoração</label>
                  <input 
                    type="datetime-local" 
                    value={formData.decorationDates.start} 
                    onChange={(e) => setFormData({...formData, decorationDates: {...formData.decorationDates, start: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data final de decoração</label>
                  <input 
                    type="datetime-local" 
                    value={formData.decorationDates.end} 
                    onChange={(e) => setFormData({...formData, decorationDates: {...formData.decorationDates, end: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>

                {/* Desmontagem */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data inicial da desmontagem</label>
                  <input 
                    type="datetime-local" 
                    value={formData.disassemblyDates.start} 
                    onChange={(e) => setFormData({...formData, disassemblyDates: {...formData.disassemblyDates, start: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Data final da desmontagem</label>
                  <input 
                    type="datetime-local" 
                    value={formData.disassemblyDates.end} 
                    onChange={(e) => setFormData({...formData, disassemblyDates: {...formData.disassemblyDates, end: e.target.value}})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" 
                  />
                </div>

                {/* Local */}
                <div className="col-span-full space-y-3">
                  <label className="text-sm font-bold text-slate-700">Local do Evento</label>
                  <input 
                    type="text" 
                    value={formData.location} 
                    onChange={(e) => setFormData({...formData, location: e.target.value})} 
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl shadow-inner" 
                    placeholder="Informe o local do evento" 
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Período de Acesso ao Manual pelos Expositores/Prestadores</h4>
                <p className="text-xs text-slate-500">Defina o período em que o link do manual estará ativo para expositores e prestadores de serviços. Fora deste período, o acesso será bloqueado e a mensagem de encerramento abaixo será mostrada.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase">Data Inicial de Acesso</label>
                    <input 
                      type="datetime-local" 
                      value={formData.manualAccessDates?.start || ''} 
                      onChange={(e) => setFormData({...formData, manualAccessDates: {...(formData.manualAccessDates || { start: '', end: '' }), start: e.target.value}})} 
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 outline-none" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase">Data Final de Acesso</label>
                    <input 
                      type="datetime-local" 
                      value={formData.manualAccessDates?.end || ''} 
                      onChange={(e) => setFormData({...formData, manualAccessDates: {...(formData.manualAccessDates || { start: '', end: '' }), end: e.target.value}})} 
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 outline-none" 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <p className="text-sm font-bold text-slate-700">Mensagem de encerramento:</p>
                <textarea 
                  value={formData.deactivationMessage} 
                  onChange={(e) => setFormData({...formData, deactivationMessage: e.target.value})} 
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl h-24 focus:ring-2 focus:ring-emerald-500/20 outline-none" 
                />
              </div>
            </section>

            {/* Step 4: Financeiro */}
            <section className="space-y-6 border-t border-slate-100 pt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="text-emerald-500" /> Financeiro
                </h3>
                {(formData.paymentMethods.boleto || formData.paymentMethods.pix || formData.paymentMethods.creditCard) && formData.financial.companyName && <Check className="text-emerald-500" size={20} />}
              </div>

              <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3 text-blue-800 shadow-sm mt-4">
                <Info className="shrink-0 mt-0.5" size={20} />
                <p className="text-sm">
                  As cobranças são realizadas na conta da euVou e possuem um sistema de Split com transferências programadas às terças e quintas. 
                  Para todas as cobranças geradas há uma taxa administrativa de 2%. Caso tenha alguma dúvida, entre em contato com o financeiro euVou através do <a href="mailto:financeiromanual@euvou.net.br" className="font-bold underline">financeiromanual@euvou.net.br</a>.
                </p>
              </div>
              
              <div className="space-y-2 mt-4">
                <p className="font-semibold text-slate-700">Formas de pagamento ativas:</p>
                <div className="grid grid-cols-3 gap-4">
                  {['Boleto', 'PIX', 'Cartão de Crédito'].map(m => (
                    <button 
                      key={m} 
                      onClick={() => togglePayment(m.toLowerCase() as keyof typeof formData.paymentMethods)} 
                      className={cn(
                        "p-4 rounded-2xl border transition-all",
                        formData.paymentMethods[m.toLowerCase() as keyof typeof formData.paymentMethods] 
                          ? "bg-emerald-50 border-emerald-500 text-emerald-700" 
                          : "bg-slate-50 border-slate-100"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                <p className="text-sm text-slate-600">Informações da conta para split:</p>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Nome da empresa" value={formData.financial.companyName} className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, companyName: e.target.value}})}/>
                  <input type="text" placeholder="CNPJ" value={formData.financial.cnpj} className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, cnpj: e.target.value}})}/>
                  <input type="text" placeholder="Agência" value={formData.financial.agency} className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, agency: e.target.value}})}/>
                  <input type="text" placeholder="Conta" value={formData.financial.account} className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, account: e.target.value}})}/>
                </div>
              </div>
            </section>

            <div className="flex gap-4 pt-4">
              <button 
                onClick={handleSaveAndRedirect}
                className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg active:scale-[0.98]"
              >
                Salvar Alterações
              </button>
              <button 
                onClick={() => handleNextStep('settings-basic-temas')}
                className="px-8 py-4 bg-[#00D26A] text-white rounded-2xl font-bold hover:bg-[#00B85C] transition-colors shadow-lg shadow-emerald-500/20"
              >
                Salvar e avançar
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400 space-y-4">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
          <Settings size={32} className="text-slate-200" />
        </div>
        <p className="font-medium">Selecione uma opção no menu lateral para configurar.</p>
      </div>
    );
  };

  const renderAdvancedSettings = () => {
    const tabs = [
      { id: 'settings-advanced-formularios', label: 'Formulários / Credenciais', icon: FileJson },
      { id: 'settings-advanced-cargos', label: 'Cargos de Credenciais', icon: Users },
      { id: 'settings-advanced-comunicados', label: 'Notificações', icon: Bell },
      { id: 'settings-advanced-downloads', label: 'Downloads', icon: Download },
      { id: 'settings-advanced-agenda', label: 'Agenda', icon: Clock },
      { id: 'settings-advanced-modelos', label: 'Modelos de Credenciais', icon: ClipboardList },
      { id: 'settings-advanced-onboarding', label: 'Onboarding', icon: LayoutGrid },
      { id: 'settings-advanced-layout', label: 'Layout do Menu', icon: LayoutGrid },
      { id: 'settings-advanced-tutorial', label: 'Configuração do Tutorial', icon: Info },
      { id: 'settings-advanced-tarefas', label: 'Tarefas', icon: CheckSquare },
      { id: 'settings-advanced-servicos', label: 'Serviços Oficiais', icon: Wrench },
      { id: 'settings-advanced-projetos', label: 'Projetos', icon: Layers },
    ];

    if (activeTab === 'settings-advanced-agenda') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Clock className="text-emerald-500" /> Agenda do Evento
              </h3>
              <div className="flex items-center gap-3">
                <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1">
                  <button 
                    onClick={() => setAgendaViewMode('list')}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                      agendaViewMode === 'list' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    Lista
                  </button>
                  <button 
                    onClick={() => setAgendaViewMode('calendar')}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                      agendaViewMode === 'calendar' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    Calendário
                  </button>
                </div>
                <button 
                  onClick={() => { 
                    const today = new Date().toISOString().split('T')[0];
                    setEditingAgendaIndex(null); 
                    setTempAgenda({ 
                      title: '', 
                      startDate: today, 
                      endDate: today, 
                      startTime: '08:00', 
                      endTime: '19:00', 
                      color: '#10b981' 
                    }); 
                    setShowAgendaModal(true); 
                  }}
                  className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
                >
                  <Plus size={16} /> Incluir
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showAgendaModal && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        {editingAgendaIndex !== null ? <Settings size={20} className="text-emerald-500" /> : <Plus size={20} className="text-emerald-500" />} {editingAgendaIndex !== null ? 'Editar Item na Agenda' : 'Incluir Item na Agenda'}
                      </h3>
                      <button onClick={() => { setShowAgendaModal(false); setEditingAgendaIndex(null); }} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                        <X size={20} />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">Nome do Item</label>
                        <input 
                          type="text" 
                          value={tempAgenda.title}
                          onChange={(e) => setTempAgenda({...tempAgenda, title: e.target.value})}
                          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                          placeholder="Ex: Cerimônia de Abertura"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase">Data Início</label>
                          <input 
                            type="date" 
                            value={tempAgenda.startDate}
                            onChange={(e) => setTempAgenda({...tempAgenda, startDate: e.target.value})}
                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase">Data Fim</label>
                          <input 
                            type="date" 
                            value={tempAgenda.endDate}
                            onChange={(e) => setTempAgenda({...tempAgenda, endDate: e.target.value})}
                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase">Horário Início (Diário)</label>
                          <input 
                            type="time" 
                            value={tempAgenda.startTime}
                            onChange={(e) => setTempAgenda({...tempAgenda, startTime: e.target.value})}
                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-400 uppercase">Horário Fim (Diário)</label>
                          <input 
                            type="time" 
                            value={tempAgenda.endTime}
                            onChange={(e) => setTempAgenda({...tempAgenda, endTime: e.target.value})}
                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">Cor do Item</label>
                        <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                          <input 
                            type="color" 
                            value={tempAgenda.color}
                            onChange={(e) => setTempAgenda({...tempAgenda, color: e.target.value})}
                            className="w-12 h-12 rounded-lg cursor-pointer border-none bg-transparent"
                          />
                          <div className="flex-1">
                            <p className="text-xs font-bold text-slate-700 uppercase tracking-tight">{tempAgenda.color}</p>
                            <p className="text-[10px] text-slate-400">Esta cor será exibida na barra lateral e na timeline.</p>
                          </div>
                          <div className="flex gap-2">
                             {['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#0f172a'].map(c => (
                               <button 
                                 key={c}
                                 onClick={() => setTempAgenda({...tempAgenda, color: c})}
                                 className={cn(
                                   "w-6 h-6 rounded-full border-2 transition-all shadow-sm",
                                   tempAgenda.color === c ? "border-slate-800 scale-125" : "border-slate-200"
                                 )}
                                 style={{ backgroundColor: c }}
                               />
                             ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => { setShowAgendaModal(false); setEditingAgendaIndex(null); }}
                        className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={() => {
                          if (tempAgenda.title && tempAgenda.startDate && tempAgenda.endDate && tempAgenda.startTime && tempAgenda.endTime) {
                            const newList = [...formData.agenda];
                            let updatedFormData = { ...formData };
                            
                            const newItem = {
                              id: editingAgendaIndex !== null ? newList[editingAgendaIndex].id : Math.random().toString(36).substr(2, 9),
                              ...tempAgenda,
                              type: editingAgendaIndex !== null ? newList[editingAgendaIndex].type : 'manual'
                            };

                            if (editingAgendaIndex !== null) {
                              const oldItem = newList[editingAgendaIndex];
                              newList[editingAgendaIndex] = newItem;
                              
                              // Sync back to base dates if it's a default item (legacy support or if we want to keep them aligned)
                              // We'll use startDate + startTime for the sync
                              const startDateTime = `${tempAgenda.startDate}T${tempAgenda.startTime}`;
                              const endDateTime = `${tempAgenda.endDate}T${tempAgenda.endTime}`;

                              if (oldItem.type === 'assembly') {
                                updatedFormData.assemblyDates = { start: startDateTime, end: endDateTime };
                              } else if (oldItem.type === 'decoration') {
                                updatedFormData.decorationDates = { start: startDateTime, end: endDateTime };
                              } else if (oldItem.type === 'realization') {
                                updatedFormData.eventDates = { start: startDateTime, end: endDateTime };
                              } else if (oldItem.type === 'disassembly') {
                                updatedFormData.disassemblyDates = { start: startDateTime, end: endDateTime };
                              }
                            } else {
                              newList.push(newItem);
                            }
                            
                            setFormData({ ...updatedFormData, agenda: newList });
                            onUpdateEvent(buildEventPayload(updatedFormData, undefined, newList));
                            setShowAgendaModal(false);
                            setEditingAgendaIndex(null);
                            setTempAgenda({ title: '', startDate: '', endDate: '', startTime: '08:00', endTime: '19:00', color: '#10b981' });
                          }
                        }}
                        className="flex-1 py-4 bg-[#00D26A] text-white rounded-2xl font-bold hover:bg-[#00B85C] transition-all"
                      >
                        {editingAgendaIndex !== null ? 'Salvar Alterações' : 'Incluir Item'}
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <div className="space-y-4">
              {agendaViewMode === 'list' ? (
                formData.agenda.length > 0 ? (
                  formData.agenda.map((item: any, idx: number) => (
                    <div key={item.id} className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-emerald-200 hover:bg-white transition-all">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        item.type === 'assembly' ? "bg-blue-100 text-blue-600" :
                        item.type === 'decoration' ? "bg-purple-100 text-purple-600" :
                        item.type === 'realization' ? "bg-emerald-100 text-emerald-600" :
                        "bg-orange-100 text-orange-600"
                      )}>
                        <Calendar size={24} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-900">{item.title}</h4>
                        <div className="flex items-center gap-4 mt-1">
                          <p className="text-sm text-slate-500 flex items-center gap-1.5">
                            <Clock size={14} /> {new Date(item.start).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                          </p>
                          <div className="w-1 h-1 bg-slate-300 rounded-full" />
                          <p className="text-sm text-slate-500 flex items-center gap-1.5">
                            <Clock size={14} /> {new Date(item.end).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button 
                          onClick={() => {
                            const startTime = item.startDate ? item.startTime : (item.start ? item.start.split('T')[1] : '08:00');
                            const endTime = item.endDate ? item.endTime : (item.end ? item.end.split('T')[1] : '19:00');
                            const startDate = item.startDate || (item.start ? item.start.split('T')[0] : '');
                            const endDate = item.endDate || (item.end ? item.end.split('T')[0] : '');

                            setTempAgenda({ 
                              title: item.title, 
                              startDate: startDate, 
                              endDate: endDate,
                              startTime: startTime,
                              endTime: endTime,
                              color: item.color || '#10b981' 
                            });
                            setEditingAgendaIndex(idx);
                            setShowAgendaModal(true);
                          }}
                          className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
                        >
                          <Settings size={18} />
                        </button>
                        <button 
                          onClick={() => {
                            const itemToDelete = formData.agenda[idx];
                            const newList = formData.agenda.filter((_, i) => i !== idx);
                            let updatedFormData = { ...formData, agenda: newList };
                            
                            // Sync back to base dates if it's a default item
                            if (itemToDelete.type === 'assembly') {
                              updatedFormData.assemblyDates = { start: '', end: '' };
                            } else if (itemToDelete.type === 'decoration') {
                              updatedFormData.decorationDates = { start: '', end: '' };
                            } else if (itemToDelete.type === 'realization') {
                              updatedFormData.eventDates = { start: '', end: '' };
                            } else if (itemToDelete.type === 'disassembly') {
                              updatedFormData.disassemblyDates = { start: '', end: '' };
                            }
                            
                            setFormData(updatedFormData);
                            onUpdateEvent(buildEventPayload(updatedFormData));
                          }}
                          className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                      <Clock className="text-slate-200" size={32} />
                    </div>
                    <p className="text-slate-500 font-medium">Nenhuma data configurada ainda.</p>
                  </div>
                )
              ) : (
                <div className="bg-slate-50 rounded-[32px] p-8 border border-slate-100 overflow-hidden shadow-inner space-y-12">
                  {/* Google Calendar Inspired Timeline View */}
                  {(() => {
                    const eventsByDay: { [key: string]: { label: string, events: any[] } } = {};
                    
                    formData.agenda.forEach(item => {
                      const startStr = item.startDate ? `${item.startDate}T${item.startTime || '00:00'}` : item.start;
                      const endStr = item.endDate ? `${item.endDate}T${item.endTime || '23:59'}` : item.end;
                      
                      if (!startStr || !endStr) return;

                      const start = new Date(startStr);
                      const end = new Date(endStr);
                      
                      // Normalize start of day
                      const current = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                      const lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());

                      while (current <= lastDay) {
                        const dayKey = current.toLocaleDateString('pt-BR');
                        const dayLabel = current.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
                        
                        if (!eventsByDay[dayKey]) eventsByDay[dayKey] = { label: dayLabel, events: [] };
                        
                        // For visualization on this specific day:
                        // If user provided specific daily times, use them.
                        // Otherwise fallback to logical extremes.
                        const [sH, sM] = (item.startTime || '08:00').split(':').map(Number);
                        const [eH, eM] = (item.endTime || '19:00').split(':').map(Number);

                        const visStart = new Date(current.getFullYear(), current.getMonth(), current.getDate(), sH, sM, 0);
                        const visEnd = new Date(current.getFullYear(), current.getMonth(), current.getDate(), eH, eM, 0);

                        eventsByDay[dayKey].events.push({
                          ...item,
                          visStart,
                          visEnd
                        });

                        current.setDate(current.getDate() + 1);
                      }
                    });

                    const sortedDayKeys = Object.keys(eventsByDay).sort((a, b) => {
                      const [dayA, monthA, yearA] = a.split('/').map(Number);
                      const [dayB, monthB, yearB] = b.split('/').map(Number);
                      return new Date(yearA, monthA - 1, dayA).getTime() - new Date(yearB, monthB - 1, dayB).getTime();
                    });

                    if (sortedDayKeys.length === 0) {
                      return (
                        <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                            <Calendar size={40} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900">Agenda Vazia</h4>
                            <p className="text-slate-500 text-sm">Adicione eventos para visualizá-los aqui.</p>
                          </div>
                        </div>
                      );
                    }

                    return sortedDayKeys.map(dayKey => {
                      const dayData = eventsByDay[dayKey];
                      
                      // Calculate Timeline range for this day
                      const minHour = Math.min(...dayData.events.map(e => e.visStart.getHours()));
                      const maxHour = Math.max(...dayData.events.map(e => e.visEnd.getHours())) + 1;
                      
                      // Hours array for the ruler
                      const hours = [];
                      for (let h = minHour; h <= maxHour; h++) {
                        hours.push(`${h.toString().padStart(2, '0')}:00`);
                      }

                      const totalMinutes = (maxHour - minHour) * 60;

                      return (
                        <div key={dayKey} className="space-y-12 pb-12 border-b border-slate-100 last:border-0 last:pb-0">
                          {/* Day Header */}
                          <div className="flex items-center gap-4">
                            <h5 className="text-xl font-black text-[#006F44] uppercase tracking-widest">{dayData.label}</h5>
                            <div className="h-px bg-slate-200 flex-1" />
                          </div>

                          <div className="space-y-10">
                            {dayData.events.sort((a, b) => a.visStart.getTime() - b.visStart.getTime()).map(event => {
                              const eventStartMinutes = (event.visStart.getHours() - minHour) * 60 + event.visStart.getMinutes();
                              const eventEndMinutes = (event.visEnd.getHours() - minHour) * 60 + event.visEnd.getMinutes();
                              const duration = eventEndMinutes - eventStartMinutes;
                              
                              const leftPercent = (eventStartMinutes / totalMinutes) * 100;
                              const widthPercent = (duration / totalMinutes) * 100;

                              return (
                                <div key={`${event.id}-${dayKey}`} className="space-y-4">
                                  {/* Item Time Ruler (above the bar) */}
                                  <div className="relative h-6 flex items-end ml-[12px]">
                                     <div className="flex-1 flex justify-between px-0">
                                       {hours.map((hour, idx) => (
                                         <div key={idx} className="flex flex-col items-center relative">
                                           <div className="h-1.5 w-px bg-slate-200" />
                                           <span className="text-[10px] font-bold text-slate-400 absolute -top-5 whitespace-nowrap">{hour}</span>
                                         </div>
                                       ))}
                                     </div>
                                  </div>

                                  <div className="bg-white/40 rounded-[32px] p-8 border border-slate-100 shadow-sm transition-all group relative overflow-visible">
                                    <div className="flex items-center justify-between mb-6">
                                       <div className="flex items-center gap-4">
                                          <div 
                                            className="w-2 h-10 rounded-full" 
                                            style={{ backgroundColor: event.color || '#10b981' }} 
                                          />
                                          <h6 className="font-black text-slate-800 uppercase tracking-tight text-xl">{event.title}</h6>
                                       </div>
                                       <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                          <button 
                                            onClick={() => {
                                              const itemToEdit = event;
                                              const startTime = itemToEdit.startDate ? itemToEdit.startTime : (itemToEdit.start ? itemToEdit.start.split('T')[1] : '08:00');
                                              const endTime = itemToEdit.endDate ? itemToEdit.endTime : (itemToEdit.end ? itemToEdit.end.split('T')[1] : '19:00');
                                              const startDate = itemToEdit.startDate || (itemToEdit.start ? itemToEdit.start.split('T')[0] : '');
                                              const endDate = itemToEdit.endDate || (itemToEdit.end ? itemToEdit.end.split('T')[0] : '');

                                              setTempAgenda({ 
                                                title: itemToEdit.title, 
                                                startDate: startDate, 
                                                endDate: endDate,
                                                startTime: startTime,
                                                endTime: endTime,
                                                color: itemToEdit.color || '#10b981' 
                                              });
                                              setEditingAgendaIndex(formData.agenda.findIndex(e => e.id === event.id));
                                              setShowAgendaModal(true);
                                            }}
                                            className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-emerald-600 shadow-sm transition-all"
                                          >
                                            <Settings size={18} />
                                          </button>
                                          <button 
                                            onClick={() => {
                                              const newList = formData.agenda.filter(e => e.id !== event.id);
                                              setFormData({...formData, agenda: newList});
                                              onUpdateEvent(buildEventPayload({...formData, agenda: newList}, undefined, newList));
                                            }}
                                            className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-red-500 shadow-sm transition-all"
                                          >
                                            <Trash2 size={18} />
                                          </button>
                                       </div>
                                    </div>

                                    {/* Visual Timeline Bar with Sub-labels */}
                                    <div className="relative h-12 flex items-center ml-[12px]">
                                       <div className="absolute inset-x-0 h-6 bg-slate-50 rounded-full" />
                                       <div 
                                          className="absolute h-6 rounded-full transition-all group-hover:brightness-110 shadow-lg"
                                          style={{ 
                                            left: `${leftPercent}%`, 
                                            width: `${widthPercent}%`, 
                                            backgroundColor: event.color || '#10b981',
                                            boxShadow: `0 4px 15px ${(event.color || '#10b981')}40`
                                          }}
                                       />
                                       
                                       <div 
                                         className="absolute -bottom-6 text-[10px] font-black text-slate-400 whitespace-nowrap"
                                         style={{ left: `${leftPercent}%` }}
                                       >
                                         {event.visStart.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                       </div>
                                       <div 
                                         className="absolute -bottom-6 text-[10px] font-black text-slate-400 whitespace-nowrap"
                                         style={{ left: `${leftPercent + widthPercent}%`, transform: 'translateX(-100%)' }}
                                       >
                                         {event.visEnd.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                       </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-comunicados') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Bell className="text-emerald-500" /> Notificações
              </h3>
              <button 
                onClick={() => {
                  setTempAnnouncement({
                    title: { pt: '', en: '', es: '' },
                    type: 'html',
                    content: { pt: '', en: '', es: '' },
                    files: { pt: null, en: null, es: null },
                    sendMode: 'now',
                    scheduledDate: '',
                    scheduledTime: '',
                    filters: {
                      exhibitor: true,
                      provider: false,
                      locations: [],
                      languages: ['pt', 'en', 'es']
                    }
                  });
                  setEditingAnnouncementIndex(null);
                  setShowAnnouncementModal(true);
                }}
                className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <Plus size={16} /> Incluir
              </button>
            </div>

            <div className="space-y-4">
              {formData.comunicados.length > 0 ? (
                formData.comunicados.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-emerald-200 hover:bg-white transition-all">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                      item.type === 'html' ? "bg-blue-100 text-blue-600" : "bg-purple-100 text-purple-600"
                    )}>
                      {item.type === 'html' ? <FileText size={24} /> : <FileJson size={24} />}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900">{typeof item.title === 'object' ? item.title.pt : item.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-wider">
                        {item.type === 'html' ? 'HTML / Texto' : 'Arquivo PDF'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => {
                          alert('Gerando relatório Excel com métricas de recebidas, lidas e não lidas para: ' + (typeof item.title === 'object' ? item.title.pt : item.title));
                        }}
                        className="p-2 hover:bg-blue-50 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                        title="Exportar Relatório Excel"
                      >
                        <Download size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          setTempAnnouncement(item);
                          setEditingAnnouncementIndex(idx);
                          setShowAnnouncementModal(true);
                        }}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
                      >
                        <Settings size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          const newList = [...formData.comunicados];
                          newList.splice(idx, 1);
                          setFormData({...formData, comunicados: newList});
                          onUpdateEvent(buildEventPayload({...formData, comunicados: newList}));
                        }}
                        className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                    <Bell className="text-slate-200" size={32} />
                  </div>
                  <p className="text-slate-500 font-medium">Nenhum comunicado configurado ainda.</p>
                </div>
              )}
            </div>

            <AnimatePresence>
              {showAnnouncementModal && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-4xl rounded-[32px] p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Plus size={20} className="text-emerald-500" /> {editingAnnouncementIndex !== null ? 'Editar Comunicado' : 'Incluir Novo Comunicado'}
                      </h3>
                      <button onClick={() => setShowAnnouncementModal(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                        <X size={20} />
                      </button>
                    </div>

                    <div className="space-y-6">
                      <div className="flex justify-center">
                        <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100 flex gap-2 w-full max-w-md">
                          <button 
                            onClick={() => setTempAnnouncement({...tempAnnouncement, type: 'html'})}
                            className={cn(
                              "flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm",
                              tempAnnouncement.type === 'html' ? "bg-white text-emerald-600 shadow-sm border border-emerald-100" : "text-slate-500 hover:text-slate-700"
                            )}
                          >
                            <FileText size={18} /> HTML / Texto
                          </button>
                          <button 
                            onClick={() => setTempAnnouncement({...tempAnnouncement, type: 'pdf'})}
                            className={cn(
                              "flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm",
                              tempAnnouncement.type === 'pdf' ? "bg-white text-emerald-600 shadow-sm border border-emerald-100" : "text-slate-500 hover:text-slate-700"
                            )}
                          >
                            <Download size={18} /> PDF
                          </button>
                        </div>
                      </div>

                      <div className="space-y-8">
                        {(['pt', 'en', 'es'] as const).map(lang => (
                          <div key={lang} className="space-y-5 p-7 bg-slate-50 rounded-[28px] border border-slate-100 relative group/lang">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className={cn(
                                  "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-sm",
                                  lang === 'pt' ? "bg-emerald-500" : lang === 'en' ? "bg-blue-900" : "bg-red-600"
                                )}>
                                  {lang.toUpperCase()}
                                </span>
                                <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider">
                                  {lang === 'pt' ? 'Português' : lang === 'en' ? 'Inglês' : 'Espanhol'}
                                </h4>
                                {lang !== 'pt' && (
                                  <button 
                                    onClick={() => {
                                      setTempAnnouncement(prev => ({
                                        ...prev,
                                        title: { ...prev.title, [lang]: prev.title.pt },
                                        content: { ...prev.content, [lang]: prev.content.pt }
                                      }));
                                    }}
                                    className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline ml-2"
                                  >
                                    <Globe size={12} /> Traduzir do português
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Título do Comunicado ({lang.toUpperCase()})</label>
                                <input 
                                  type="text" 
                                  value={tempAnnouncement.title[lang]}
                                  onChange={(e) => setTempAnnouncement({
                                    ...tempAnnouncement, 
                                    title: { ...tempAnnouncement.title, [lang]: e.target.value }
                                  })}
                                  className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all"
                                  placeholder={`Título em ${lang === 'pt' ? 'Português' : lang === 'en' ? 'Inglês' : 'Espanhol'}`}
                                />
                              </div>

                              {tempAnnouncement.type === 'html' ? (
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 text-emerald-600">Conteúdo do Comunicado</label>
                                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                                    <QuillEditor 
                                      value={tempAnnouncement.content[lang]}
                                      onChange={(val) => setTempAnnouncement(prev => ({
                                        ...prev,
                                        content: { ...prev.content, [lang]: val }
                                      }))}
                                      className="min-h-[220px]"
                                    />
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 text-blue-600">Arquivo PDF</label>
                                  <label className="flex flex-col items-center justify-center w-full min-h-[140px] bg-white border-2 border-dashed border-slate-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 transition-all cursor-pointer group shadow-sm">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                      <Download className="w-10 h-10 mb-3 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                                      <p className="text-sm text-slate-600 group-hover:text-emerald-700 font-bold mb-1">
                                        {tempAnnouncement.files[lang] ? 'PDF Selecionado' : 'Clique para selecionar o PDF'}
                                      </p>
                                      <p className="text-xs text-slate-400">PDF apenas. Máximo 10MB.</p>
                                      {tempAnnouncement.files[lang] && (
                                        <div className="mt-4 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold flex items-center gap-2">
                                          <Check size={14} /> Arquivo Carregado
                                        </div>
                                      )}
                                    </div>
                                    <input 
                                      type="file" 
                                      className="hidden" 
                                      accept=".pdf" 
                                      onChange={(e) => handleAnnouncementFileUpload(e, lang)}
                                    />
                                  </label>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Configurações de Envio e Filtros */}
                      <div className="space-y-6 pt-6 border-t border-slate-100">
                        <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                          <Clock size={20} className="text-emerald-500" /> Configurações de Envio
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Programação de Envio</label>
                            <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                              <button
                                onClick={() => setTempAnnouncement({...tempAnnouncement, sendMode: 'now'})}
                                className={cn("flex-1 py-2 text-sm font-bold rounded-lg transition-all", tempAnnouncement.sendMode === 'now' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700")}
                              >
                                Enviar na hora
                              </button>
                              <button
                                onClick={() => setTempAnnouncement({...tempAnnouncement, sendMode: 'scheduled'})}
                                className={cn("flex-1 py-2 text-sm font-bold rounded-lg transition-all", tempAnnouncement.sendMode === 'scheduled' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700")}
                              >
                                Programar
                              </button>
                            </div>
                            
                            {tempAnnouncement.sendMode === 'scheduled' && (
                              <div className="grid grid-cols-2 gap-3 mt-3 animate-in fade-in slide-in-from-top-2">
                                <input
                                  type="date"
                                  value={tempAnnouncement.scheduledDate || ''}
                                  onChange={(e) => setTempAnnouncement({...tempAnnouncement, scheduledDate: e.target.value})}
                                  className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                                />
                                <input
                                  type="time"
                                  value={tempAnnouncement.scheduledTime || ''}
                                  onChange={(e) => setTempAnnouncement({...tempAnnouncement, scheduledTime: e.target.value})}
                                  className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                                />
                              </div>
                            )}
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Público-Alvo (Filtros)</label>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                              <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    checked={tempAnnouncement.filters?.exhibitor !== false}
                                    onChange={(e) => setTempAnnouncement({...tempAnnouncement, filters: {...tempAnnouncement.filters, exhibitor: e.target.checked}})}
                                    className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-500" 
                                  />
                                  <span className="text-sm font-medium text-slate-700">Expositor</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    checked={tempAnnouncement.filters?.provider || false}
                                    onChange={(e) => setTempAnnouncement({...tempAnnouncement, filters: {...tempAnnouncement.filters, provider: e.target.checked}})}
                                    className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-500" 
                                  />
                                  <span className="text-sm font-medium text-slate-700">Prestador</span>
                                </label>
                              </div>
                              <div className="pt-2 border-t border-slate-200 space-y-2">
                                <label className="text-xs font-bold text-slate-500">Filtrar por Local (Pressione Enter para adicionar)</label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {(tempAnnouncement.filters?.locations || []).map((loc: string, i: number) => (
                                    <span key={i} className="bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-md text-xs flex items-center gap-1">
                                      {loc}
                                      <button onClick={() => setTempAnnouncement({...tempAnnouncement, filters: {...tempAnnouncement.filters, locations: tempAnnouncement.filters.locations.filter((_: any, idx: number) => idx !== i)}})} className="hover:text-red-500"><X size={12} /></button>
                                    </span>
                                  ))}
                                </div>
                                <input 
                                  type="text" 
                                  placeholder="Ex: Pavilhão 1, Rua A" 
                                  className="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && e.currentTarget.value) {
                                      e.preventDefault();
                                      const newLoc = e.currentTarget.value.trim();
                                      const currentLocs = tempAnnouncement.filters?.locations || [];
                                      if (!currentLocs.includes(newLoc)) {
                                        setTempAnnouncement({...tempAnnouncement, filters: {...tempAnnouncement.filters, locations: [...currentLocs, newLoc]}});
                                      }
                                      e.currentTarget.value = '';
                                    }
                                  }}
                                />
                              </div>
                              {formData.contrato?.tiposMontagem?.length > 0 && (
                                <div className="pt-2 border-t border-slate-200 space-y-2">
                                  <label className="text-xs font-bold text-slate-500">Filtrar por Tipo de Montagem</label>
                                  <div className="flex flex-col gap-2 max-h-32 overflow-y-auto">
                                    {formData.contrato.tiposMontagem.map((tm: any, i: number) => (
                                      <label key={i} className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                          type="checkbox" 
                                          checked={(tempAnnouncement.filters?.assemblyTypes || []).includes(tm.name)}
                                          onChange={(e) => {
                                            let types = tempAnnouncement.filters?.assemblyTypes || [];
                                            if (e.target.checked) types = [...types, tm.name];
                                            else types = types.filter((t: string) => t !== tm.name);
                                            setTempAnnouncement({...tempAnnouncement, filters: {...tempAnnouncement.filters, assemblyTypes: types}});
                                          }}
                                          className="w-3.5 h-3.5 text-emerald-500 rounded focus:ring-emerald-500" 
                                        />
                                        <span className="text-xs font-medium text-slate-700">{tm.name}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              )}
                              <div className="pt-2 border-t border-slate-200">
                                <p className="text-xs font-bold text-slate-500 mb-2">Idiomas Recebedores:</p>
                                <div className="flex gap-2">
                                  {['pt', 'en', 'es'].map(lang => (
                                    <label key={lang} className="flex items-center gap-1.5 cursor-pointer">
                                      <input 
                                        type="checkbox" 
                                        checked={(tempAnnouncement.filters?.languages || ['pt', 'en', 'es']).includes(lang)}
                                        onChange={(e) => {
                                          let langs = tempAnnouncement.filters?.languages || ['pt', 'en', 'es'];
                                          if (e.target.checked) langs = [...langs, lang];
                                          else langs = langs.filter((l: string) => l !== lang);
                                          setTempAnnouncement({...tempAnnouncement, filters: {...tempAnnouncement.filters, languages: langs}});
                                        }}
                                        className="w-3.5 h-3.5 text-emerald-500 rounded focus:ring-emerald-500" 
                                      />
                                      <span className="text-xs font-bold text-slate-600 uppercase">{lang}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-6 shrink-0 bg-white sticky bottom-0 border-t border-slate-50 mt-6">
                      <button 
                        onClick={() => setShowAnnouncementModal(false)}
                        className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={() => {
                          if (tempAnnouncement.title.pt) {
                            const newList = [...formData.comunicados];
                            if (editingAnnouncementIndex !== null) {
                              newList[editingAnnouncementIndex] = tempAnnouncement;
                            } else {
                              newList.push({
                                ...tempAnnouncement,
                                id: Math.random().toString(36).substr(2, 9),
                                date: new Date().toLocaleDateString('pt-BR')
                              });
                            }
                            setFormData({...formData, comunicados: newList});
                            onUpdateEvent(buildEventPayload({...formData, comunicados: newList}));
                            setShowAnnouncementModal(false);
                            setShowSuccess(true);
                          }
                        }}
                        className="flex-1 py-4 bg-[#00D26A] text-white rounded-2xl font-bold hover:bg-[#00B85C] transition-all"
                      >
                        Salvar Comunicado
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-cargos') {
      const allCreds = formData.forms.flatMap((f: any) => 
          (f.credentials || []).map((c: any, index: number) => ({ 
              ...c, 
              id: c.id || `cred-${f.id}-${index}`, 
              formId: f.id, 
              formName: f.name.pt 
          }))
      );

      const activeCred = allCreds.find((c: any) => c.id === selectedCredGroup) || allCreds[0];
      
      const predefinedCargos = [
        "Acionista", "Administrador(a)", "Analista", "Arquiteto", 
        "Auxiliar de Limpeza", "Bombeiro", "Diretor Geral", "Engenheiro", 
        "Diretor de Marketing", 'Técnico de Segurança'
      ];
      
      const cargosDisponiveis = (formData as any).cargosDisponiveis || predefinedCargos.map((c, i) => ({ id: `pdef-${i}`, name: { pt: c } }));
      
      const chosenPositions = activeCred?.positions || [];
      const chosenNames = chosenPositions.map((p: any) => p.name.pt.toLowerCase());
      
      const filteredAvailable = cargosDisponiveis.filter((p: any) => !chosenNames.includes(p.name.pt.toLowerCase()));

      const handleAddSelectedToChosen = () => {
        if (!activeCred || selectedAvailableCargos.length === 0) return;
        
        const posToAdd = filteredAvailable.filter((p: any) => selectedAvailableCargos.includes(p.id));
        
        const newForms = formData.forms.map((f: any) => {
            if (f.id === activeCred.formId) {
                const newCreds = (f.credentials || []).map((c: any, index: number) => {
                    const curId = c.id || `cred-${f.id}-${index}`;
                    if (curId === activeCred.id) {
                        const newPos = [...(c.positions || []), ...posToAdd.map((p: any) => ({ id: p.id && !p.id.startsWith('pdef-') ? p.id : Math.random().toString(36).substring(2,9), name: { pt: p.name.pt } }))];
                        return { ...c, positions: newPos };
                    }
                    return c;
                });
                return { ...f, credentials: newCreds };
            }
            return f;
        });
        
        const newFormData = { ...formData, forms: newForms, cargosDisponiveis };
        setFormData(newFormData);
        onUpdateEvent(buildEventPayload(newFormData));
        setSelectedAvailableCargos([]);
      };

      const handleRemoveSelectedFromChosen = () => {
        if (!activeCred || selectedChosenCargos.length === 0) return;
        
        const newForms = formData.forms.map((f: any) => {
            if (f.id === activeCred.formId) {
                const newCreds = (f.credentials || []).map((c: any, index: number) => {
                    const curId = c.id || `cred-${f.id}-${index}`;
                    if (curId === activeCred.id) {
                        const newPos = (c.positions || []).filter((p: any) => !selectedChosenCargos.includes(p.id));
                        return { ...c, positions: newPos };
                    }
                    return c;
                });
                return { ...f, credentials: newCreds };
            }
            return f;
        });
        
        const newFormData = { ...formData, forms: newForms, cargosDisponiveis };
        setFormData(newFormData);
        onUpdateEvent(buildEventPayload(newFormData));
        setSelectedChosenCargos([]);
      };

      const handleAddGlobalCargo = () => {
        const name = prompt("Digite o nome do novo cargo:");
        if (!name?.trim()) return;
        
        const newCargo = { id: `pcustom-${Math.random().toString(36).substring(2,9)}`, name: { pt: name.trim() } };
        const newFormData = { ...formData, cargosDisponiveis: [...cargosDisponiveis, newCargo] };
        setFormData(newFormData);
        onUpdateEvent(buildEventPayload(newFormData));
      };

      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full mb-20 max-w-7xl">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="mb-2">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-2">
                <Users className="text-emerald-500" />
                Cargos por Credencial
                </h3>
                <p className="text-slate-500 font-medium text-sm">Selecione os cargos para cada tipo de serviço / credencial que serão exibidos no momento do credenciamento.</p>
            </div>

            {allCreds.length === 0 ? (
                <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">Nenhuma credencial configurada nos formulários.</p>
                    <p className="text-slate-400 text-sm mt-1">Vá até Formulários / Credenciais e adicione as credenciais primeiro.</p>
                </div>
            ) : (
                <div className="flex gap-4">
                  
                  {/* Left Column: Tipo de Serviço */}
                  <div className="w-[200px] flex-shrink-0 flex flex-col space-y-2">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider h-6 flex items-center">Tipo de Serviço</div>
                    <div className="border border-slate-200 bg-white h-[400px] overflow-y-auto rounded-xl shadow-inner">
                      {allCreds.map((cred: any, index: number) => (
                        <div 
                          key={cred.id || `service-${index}`}
                          onClick={() => { setSelectedCredGroup(cred.id); setSelectedAvailableCargos([]); setSelectedChosenCargos([]); }}
                          className={cn(
                            "px-4 py-2.5 text-xs font-bold uppercase cursor-pointer transition-colors border-b border-slate-100 last:border-0",
                            (selectedCredGroup ? selectedCredGroup === cred.id : activeCred?.id === cred.id)
                              ? "bg-slate-100 text-slate-900 border-l-4 border-l-slate-900 pl-3" 
                              : "text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          {cred.name.pt}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Middle Column: Cargos Escolhidos */}
                  <div className="w-[300px] flex-shrink-0 flex flex-col space-y-2">
                    <div className="flex items-center justify-between h-6">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cargos Escolhidos</div>
                      <button 
                        onClick={handleAddGlobalCargo} 
                        className="text-[10px] font-bold uppercase text-slate-900 hover:text-emerald-600 flex items-center gap-1 transition-colors"
                      >
                        <Plus size={12} strokeWidth={3} /> Acrescentar Cargo
                      </button>
                    </div>
                    <div className="border border-slate-200 bg-white h-[400px] overflow-y-auto rounded-xl shadow-inner">
                      {chosenPositions.map((pos: any, index: number) => (
                        <div 
                          key={pos.id || `chosen-${index}`}
                          onClick={() => {
                            if (selectedChosenCargos.includes(pos.id)) {
                              setSelectedChosenCargos(selectedChosenCargos.filter(id => id !== pos.id));
                            } else {
                              setSelectedChosenCargos([...selectedChosenCargos, pos.id]);
                            }
                          }}
                          className={cn(
                            "px-4 py-2.5 text-[11px] uppercase cursor-pointer border-b border-slate-100 last:border-0 select-none transition-colors",
                            selectedChosenCargos.includes(pos.id) ? "bg-slate-100 text-slate-900 font-bold border-l-4 border-l-slate-900 pl-3" : "text-slate-700 hover:bg-slate-50 font-medium"
                          )}
                        >
                          {pos.name.pt}
                        </div>
                      ))}
                      {chosenPositions.length === 0 && <div className="p-4 text-xs italic text-slate-400">Nenhum cargo escolhido.</div>}
                    </div>
                  </div>

                  {/* Arrows Column */}
                  <div className="flex flex-col items-center justify-center gap-4 px-2">
                    <button 
                      onClick={handleAddSelectedToChosen}
                      className="w-8 h-8 bg-slate-900 hover:bg-slate-700 text-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all"
                      title="Incluir na lista"
                    >
                      <ChevronLeft size={20} strokeWidth={3} />
                    </button>
                    <button 
                      onClick={handleRemoveSelectedFromChosen}
                      className="w-8 h-8 bg-slate-900 hover:bg-slate-700 text-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all"
                      title="Remover da lista"
                    >
                      <ChevronRight size={20} strokeWidth={3} />
                    </button>
                  </div>

                  {/* Right Column: Cargos Disponíveis */}
                  <div className="flex-1 flex flex-col space-y-2">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider h-6 flex items-center">Cargos Disponíveis</div>
                    <div className="border border-slate-200 bg-white h-[400px] overflow-y-auto rounded-xl shadow-inner">
                      {filteredAvailable.map((pos: any, index: number) => (
                        <div 
                          key={pos.id || `avail-${index}`}
                          onClick={(e) => {
                            if ((e.target as HTMLElement).tagName.toLowerCase() === 'input') return;
                            
                            if (selectedAvailableCargos.includes(pos.id)) {
                              setSelectedAvailableCargos(selectedAvailableCargos.filter(id => id !== pos.id));
                            } else {
                              setSelectedAvailableCargos([...selectedAvailableCargos, pos.id]);
                            }
                          }}
                          className="px-4 py-2 hover:bg-slate-50 cursor-pointer flex items-center gap-3 select-none border-b border-slate-100 last:border-0"
                        >
                          <input 
                            type="checkbox"
                            checked={selectedAvailableCargos.includes(pos.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAvailableCargos([...selectedAvailableCargos, pos.id]);
                              } else {
                                setSelectedAvailableCargos(selectedAvailableCargos.filter(id => id !== pos.id));
                              }
                            }}
                            className="w-3.5 h-3.5 rounded border-slate-300 text-slate-900 focus:ring-0 cursor-pointer"
                          />
                          <span className="text-[11px] uppercase font-medium text-slate-700">{pos.name.pt}</span>
                        </div>
                      ))}
                      {filteredAvailable.length === 0 && <div className="p-4 text-xs italic text-slate-400">Nenhum cargo disponível.</div>}
                    </div>
                  </div>

                </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-tutorial') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Info className="text-emerald-500" /> Configuração do Tutorial do Expositor
                </h3>
                <p className="text-sm text-slate-500 mt-1">Defina o texto de boas-vindas e as explicações passo a passo dos menus para o primeiro acesso dos expositores.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.tutorial?.isActive ?? true} 
                  onChange={(e) => {
                    const updated = {
                      ...formData,
                      tutorial: {
                        ...(formData.tutorial || {}),
                        isActive: e.target.checked
                      }
                    };
                    setFormData(updated);
                    onUpdateEvent(buildEventPayload(updated));
                  }}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 animate-none"></div>
                <span className="ml-3 text-sm font-bold text-slate-700">Tutorial Ativo</span>
              </label>
            </div>

            {/* Language tabs for Welcome Text */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="text-sm font-bold text-slate-800">Mensagem de Boas-vindas (Modal Inicial):</h4>
              <div className="flex gap-2 bg-slate-50 p-1 rounded-xl w-fit">
                {(['pt', 'en', 'es'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setActiveLanguage(lang)}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-xs font-bold uppercase transition-all",
                      activeLanguage === lang ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <textarea
                value={formData.tutorial?.welcome?.[activeLanguage] || ''}
                onChange={(e) => {
                  const updated = {
                    ...formData,
                    tutorial: {
                      ...(formData.tutorial || {}),
                      welcome: {
                        ...(formData.tutorial?.welcome || {}),
                        [activeLanguage]: e.target.value
                      }
                    }
                  };
                  setFormData(updated);
                  onUpdateEvent(buildEventPayload(updated));
                }}
                className="w-full min-h-[100px] p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder={`Texto de boas-vindas em ${activeLanguage.toUpperCase()}`}
              />
            </div>

            {/* Steps list */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800">Etapas de Explicação do Menu:</h4>
                <button
                  onClick={() => {
                    const newStep = {
                      id: `step-${Math.random().toString(36).substr(2, 9)}`,
                      targetMenu: 'Home',
                      pt: 'Nova etapa do tutorial em Português',
                      en: 'New tutorial step in English',
                      es: 'Nuevo paso del tutorial en Español'
                    };
                    const updated = {
                      ...formData,
                      tutorial: {
                        ...(formData.tutorial || {}),
                        steps: [...(formData.tutorial?.steps || []), newStep]
                      }
                    };
                    setFormData(updated);
                    onUpdateEvent(buildEventPayload(updated));
                  }}
                  className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
                >
                  <Plus size={16} /> Adicionar Etapa
                </button>
              </div>

              <div className="space-y-4">
                {(formData.tutorial?.steps || []).map((step: any, index: number) => (
                  <div key={step.id || index} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-emerald-100 text-emerald-700 font-bold rounded-full flex items-center justify-center text-xs">
                          {index + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-500">Menu Alvo:</span>
                          <select
                            value={step.targetMenu}
                            onChange={(e) => {
                              const stepsCopy = [...formData.tutorial.steps];
                              stepsCopy[index] = { ...step, targetMenu: e.target.value };
                              const updated = { ...formData, tutorial: { ...formData.tutorial, steps: stepsCopy } };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="bg-white border border-slate-200 text-xs rounded-lg py-1 px-2 font-semibold"
                          >
                            <option value="Home">Home</option>
                            <option value="Onboarding">Onboarding</option>
                            <option value="Pedidos">Pedidos</option>
                            <option value="Tarefas">Tarefas</option>
                            <option value="Serviços Oficiais">Serviços Oficiais</option>
                            <option value="Projetos">Projetos</option>
                            <option value="Downloads">Downloads</option>
                            <option value="Manuais">Manuais</option>
                            <option value="Credenciais">Credenciais</option>
                            <option value="Convites">Convites</option>
                            <option value="Coletor de Contatos">Coletor de Contatos</option>
                            <option value="Suporte">Suporte</option>
                            <option value="Notificações">Notificações</option>
                          </select>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const stepsCopy = formData.tutorial.steps.filter((s: any) => s.id !== step.id);
                          const updated = { ...formData, tutorial: { ...formData.tutorial, steps: stepsCopy } };
                          setFormData(updated);
                          onUpdateEvent(buildEventPayload(updated));
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">Explicação em PT:</label>
                        <textarea
                          value={step.pt}
                          onChange={(e) => {
                            const stepsCopy = [...formData.tutorial.steps];
                            stepsCopy[index] = { ...step, pt: e.target.value };
                            const updated = { ...formData, tutorial: { ...formData.tutorial, steps: stepsCopy } };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs"
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">Explicação em EN:</label>
                        <textarea
                          value={step.en}
                          onChange={(e) => {
                            const stepsCopy = [...formData.tutorial.steps];
                            stepsCopy[index] = { ...step, en: e.target.value };
                            const updated = { ...formData, tutorial: { ...formData.tutorial, steps: stepsCopy } };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs"
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">Explicação em ES:</label>
                        <textarea
                          value={step.es}
                          onChange={(e) => {
                            const stepsCopy = [...formData.tutorial.steps];
                            stepsCopy[index] = { ...step, es: e.target.value };
                            const updated = { ...formData, tutorial: { ...formData.tutorial, steps: stepsCopy } };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs"
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-tarefas') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <CheckSquare className="text-emerald-500" /> Configuração de Tarefas Gamificadas
                </h3>
                <p className="text-sm text-slate-500 mt-1">Gerencie as tarefas dos expositores para acompanhar o preenchimento de formulários e outras obrigações com gamificação.</p>
              </div>
              <button
                onClick={() => {
                  const title = prompt("Nome da Tarefa (PT):");
                  if (!title) return;
                  const newT = {
                    id: `task-${Math.random().toString(36).substr(2, 9)}`,
                    title: { pt: title, en: '', es: '' },
                    local: '',
                    tipoMontagem: '',
                    language: 'todos',
                    formId: '',
                    isDone: false
                  };
                  const updated = { ...formData, tasks: [...(formData.tasks || []), newT] };
                  setFormData(updated);
                  onUpdateEvent(buildEventPayload(updated));
                }}
                className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <Plus size={16} /> Criar Tarefa Manual
              </button>
            </div>

            {/* Excel / CSV Importer */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Download size={18} className="text-emerald-500" /> Importar Planilha de Tarefas (Excel / CSV)
              </h4>
              <p className="text-xs text-slate-500">
                Cole aqui as linhas copiadas de sua planilha Excel. As colunas devem seguir a ordem exata ou conter cabeçalhos:<br />
                <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">Nome da tarefa PT | Nome da tarefa EN | Nome da tarefa ES | Local | Tipo de montagem | Formulário</code>
              </p>
              <textarea
                placeholder="Copie as células do Excel e cole aqui..."
                className="w-full h-32 p-3 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                id="tasksBulkImportInput"
              />
              <button
                onClick={() => {
                  const el = document.getElementById('tasksBulkImportInput') as HTMLTextAreaElement;
                  if (!el || !el.value.trim()) {
                    alert('Cole os dados da planilha antes de prosseguir.');
                    return;
                  }
                  const lines = el.value.split('\n');
                  const importedList: any[] = [];
                  lines.forEach((line) => {
                    const cols = line.split('\t').map(c => c.trim());
                    if (cols.length < 2) return;
                    if (cols[0].toLowerCase().includes('nome') && cols[0].toLowerCase().includes('pt')) return;
                    
                    const formTitle = cols[5] || '';
                    const matchedForm = formData.forms.find((f: any) => 
                      f.name?.pt?.toLowerCase() === formTitle.toLowerCase() || 
                      f.title?.toLowerCase() === formTitle.toLowerCase()
                    );

                    importedList.push({
                      id: `task-imported-${Math.random().toString(36).substr(2, 9)}`,
                      title: {
                        pt: cols[0] || 'Sem título PT',
                        en: cols[1] || '',
                        es: cols[2] || ''
                      },
                      local: cols[3] || '',
                      tipoMontagem: cols[4] || '',
                      language: 'todos',
                      formId: matchedForm?.id || '',
                      isDone: false
                    });
                  });

                  if (importedList.length > 0) {
                    const updated = { ...formData, tasks: [...(formData.tasks || []), ...importedList] };
                    setFormData(updated);
                    onUpdateEvent(buildEventPayload(updated));
                    el.value = '';
                    alert(`Sucesso! ${importedList.length} tarefas importadas.`);
                  } else {
                    alert('Nenhuma tarefa válida encontrada para importar.');
                  }
                }}
                className="bg-slate-950 text-white font-bold py-2 px-4 rounded-lg text-xs hover:bg-slate-800 transition-colors"
              >
                Processar Importação
              </button>
            </div>

            {/* Tasks List */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800">Tarefas Cadastradas:</h4>
              {(formData.tasks || []).length === 0 ? (
                <p className="text-sm text-slate-400 italic">Nenhuma tarefa configurada.</p>
              ) : (
                <div className="space-y-4">
                  {(formData.tasks || []).map((task: any, index: number) => (
                    <div key={task.id} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                          Tarefa #{index + 1}
                        </span>
                        <button
                          onClick={() => {
                            const filtered = formData.tasks.filter((t: any) => t.id !== task.id);
                            const updated = { ...formData, tasks: filtered };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }}
                          className="text-red-500 hover:text-red-700 text-xs"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Title edits */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500">Título PT:</label>
                          <input
                            type="text"
                            value={task.title?.pt || ''}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, title: { ...task.title, pt: e.target.value } };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs mt-1 font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500">Título EN:</label>
                          <input
                            type="text"
                            value={task.title?.en || ''}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, title: { ...task.title, en: e.target.value } };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500">Título ES:</label>
                          <input
                            type="text"
                            value={task.title?.es || ''}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, title: { ...task.title, es: e.target.value } };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs mt-1"
                          />
                        </div>
                      </div>

                      {/* Filters and mapping */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                        {/* Local filter */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">Filtrar Local:</label>
                          <select
                            value={task.local || ''}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, local: e.target.value };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="">Todos Locais</option>
                            {(formData.contrato?.locais || []).map((loc: any, idx: number) => {
                              const locVal = typeof loc === 'string' ? loc : (loc?.name || '');
                              return (
                                <option key={idx} value={locVal}>{locVal}</option>
                              );
                            })}
                          </select>
                        </div>

                        {/* Tipo Montagem filter */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">Tipo Montagem:</label>
                          <select
                            value={task.tipoMontagem || ''}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, tipoMontagem: e.target.value };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="">Todos Tipos</option>
                            {(formData.contrato?.tiposMontagem || []).map((type: any) => (
                              <option key={type.name} value={type.name}>{type.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Idioma filter */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">Idioma:</label>
                          <select
                            value={task.language || 'todos'}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, language: e.target.value };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="todos">Todos Idiomas</option>
                            <option value="pt">Apenas PT</option>
                            <option value="en">Apenas EN</option>
                            <option value="es">Apenas ES</option>
                          </select>
                        </div>

                        {/* Linked form */}
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">Formulário Vinculado:</label>
                          <select
                            value={task.formId || ''}
                            onChange={(e) => {
                              const list = [...formData.tasks];
                              list[index] = { ...task, formId: e.target.value };
                              const updated = { ...formData, tasks: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
                          >
                            <option value="">Nenhum (Tarefa Manual)</option>
                            {(formData.forms || []).map((form: any) => (
                              <option key={form.id} value={form.id}>{form.name?.pt || form.title || 'Formulário'}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-servicos') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Wrench className="text-emerald-500" /> Configuração de Serviços Oficiais
                </h3>
                <p className="text-sm text-slate-500 mt-1">Configure as empresas recomendadas e parceiros homologados do evento com contato direto para os expositores.</p>
              </div>
              <button
                onClick={() => {
                  const newC = {
                    id: `servico-${Math.random().toString(36).substr(2, 9)}`,
                    name: 'Nova Empresa Oficial',
                    description: 'Descrição resumida do serviço prestado.',
                    email: '',
                    phone: '',
                    contact: 'Nome do Contato',
                    logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&h=300&fit=crop'
                  };
                  const updated = { ...formData, servicos: [...(formData.servicos || []), newC] };
                  setFormData(updated);
                  onUpdateEvent(buildEventPayload(updated));
                }}
                className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
              >
                <Plus size={16} /> Adicionar Empresa Oficial
              </button>
            </div>

            {/* List of services */}
            <div className="space-y-6">
              {(formData.servicos || []).length === 0 ? (
                <p className="text-sm text-slate-400 italic">Nenhum serviço homologado configurado.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(formData.servicos || []).map((servico: any, index: number) => (
                    <div key={servico.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-200 flex flex-col gap-4 relative">
                      <button
                        onClick={() => {
                          const filtered = formData.servicos.filter((s: any) => s.id !== servico.id);
                          const updated = { ...formData, servicos: filtered };
                          setFormData(updated);
                          onUpdateEvent(buildEventPayload(updated));
                        }}
                        className="absolute top-4 right-4 text-red-500 hover:text-red-700"
                        title="Excluir empresa"
                      >
                        <Trash2 size={16} />
                      </button>

                      {/* Header with quick info */}
                      <div className="flex gap-4 items-center">
                        <img 
                          src={servico.logo || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300&h=300&fit=crop'} 
                          alt={servico.name} 
                          className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm"
                        />
                        <div className="flex-1">
                          <input
                            type="text"
                            value={servico.name}
                            onChange={(e) => {
                              const list = [...formData.servicos];
                              list[index] = { ...servico, name: e.target.value };
                              const updated = { ...formData, servicos: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="bg-transparent font-bold text-slate-800 text-sm border-b border-transparent hover:border-slate-300 focus:border-emerald-500 w-full focus:outline-none"
                            placeholder="Nome da Empresa"
                          />
                          <input
                            type="text"
                            value={servico.contact}
                            onChange={(e) => {
                              const list = [...formData.servicos];
                              list[index] = { ...servico, contact: e.target.value };
                              const updated = { ...formData, servicos: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="bg-transparent text-xs text-slate-500 border-b border-transparent hover:border-slate-300 focus:border-emerald-500 w-full focus:outline-none mt-1"
                            placeholder="Nome do Contato"
                          />
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">Descrição do Serviço:</label>
                        <textarea
                          value={servico.description}
                          onChange={(e) => {
                            const list = [...formData.servicos];
                            list[index] = { ...servico, description: e.target.value };
                            const updated = { ...formData, servicos: list };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
                          rows={2}
                          placeholder="Ex: Montadora homologada oficial, locadora de móveis..."
                        />
                      </div>

                      {/* Phone, email, and logo url */}
                      <div className="flex flex-col gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">E-mail de Contato:</label>
                          <input
                            type="email"
                            value={servico.email}
                            onChange={(e) => {
                              const list = [...formData.servicos];
                              list[index] = { ...servico, email: e.target.value };
                              const updated = { ...formData, servicos: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                            placeholder="contato@empresa.com"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">WhatsApp (com DDD):</label>
                          <input
                            type="text"
                            value={servico.phone}
                            onChange={(e) => {
                              const list = [...formData.servicos];
                              list[index] = { ...servico, phone: e.target.value };
                              const updated = { ...formData, servicos: list };
                              setFormData(updated);
                              onUpdateEvent(buildEventPayload(updated));
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                            placeholder="11999999999"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 block mb-1">URL da Logo (300px X 300px):</label>
                        <input
                          type="text"
                          value={servico.logo || ''}
                          onChange={(e) => {
                            const list = [...formData.servicos];
                            list[index] = { ...servico, logo: e.target.value };
                            const updated = { ...formData, servicos: list };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }}
                          className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs mt-1"
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-layout') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <LayoutGrid className="text-emerald-500" /> Layout do Menu
                </h3>
                <p className="text-sm text-slate-500 mt-1">Defina a ordem, os nomes personalizados e o visual dos menus no Portal do Expositor.</p>
              </div>
              {formData.menuLayout?.length > 0 && (
                <button 
                  onClick={() => {
                    if (confirm('Isso irá restaurar todos os itens do menu para o padrão. Deseja continuar?')) {
                      const defaultLayout = [
                        { originalId: 'Home', label: 'Home', icon: 'Home', iconColor: 'white' },
                        { originalId: 'Onboarding', label: 'Onboarding', icon: 'Rocket', iconColor: 'white' },
                        { originalId: 'Pedidos', label: 'Pedidos', icon: 'ShoppingCart', iconColor: 'white' },
                        { originalId: 'Tarefas', label: 'Tarefas', icon: 'CheckSquare', iconColor: 'white' },
                        { originalId: 'Serviços Oficiais', label: 'Serviços Oficiais', icon: 'Wrench', iconColor: 'white' },
                        { originalId: 'Projetos', label: 'Projetos', icon: 'Layers', iconColor: 'white' },
                        { originalId: 'Downloads', label: 'Downloads', icon: 'Download', iconColor: 'white' },
                        { originalId: 'Manuais', label: 'Manuais', icon: 'BookOpen', iconColor: 'white' },
                        { originalId: 'Credenciais', label: 'Credenciais', icon: 'Badge', iconColor: 'white' },
                        { originalId: 'Convites', label: 'Convites', icon: 'Ticket', iconColor: 'white' },
                        { originalId: 'Coletor de Contatos', label: 'Coletor de Contatos', icon: 'Smartphone', iconColor: 'white' },
                        { originalId: 'Suporte', label: 'Suporte', icon: 'Headphones', iconColor: 'white' },
                        { originalId: 'Notificações', label: 'Notificações', icon: 'Bell', iconColor: 'white' }
                      ];
                      const updated = {
                        ...formData, 
                        menuLayout: defaultLayout,
                        menuCategories: ['Geral', 'Espaço', 'Comercial', 'Conta']
                      }; 
                      setFormData(updated); 
                      onUpdateEvent(buildEventPayload(updated));
                    }
                  }}
                  className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Restaurar Padrão
                </button>
              )}
            </div>

            {/* Títulos de Separação (Categorias) */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
              <div>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <span>📂</span> Configuração dos Títulos de Separação (Categorias)
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Crie os títulos para as separações do menu (ex: GERAL, ESPAÇO, COMERCIAL, CONTA). Deixe sem nenhuma categoria se preferir um menu sequencial sem separações.
                </p>
              </div>

              {/* Add category form */}
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  placeholder="Nome do novo título de separação (ex: COMERCIAL)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const trimmed = newCategoryName.trim();
                      if (trimmed) {
                        const currentCats = formData.menuCategories || [];
                        if (currentCats.includes(trimmed)) {
                          alert('Este título de separação já existe.');
                          return;
                        }
                        const updatedCats = [...currentCats, trimmed];
                        setFormData({ ...formData, menuCategories: updatedCats });
                        setNewCategoryName('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = newCategoryName.trim();
                    if (trimmed) {
                      const currentCats = formData.menuCategories || [];
                      if (currentCats.includes(trimmed)) {
                        alert('Este título de separação já existe.');
                        return;
                      }
                      const updatedCats = [...currentCats, trimmed];
                      setFormData({ ...formData, menuCategories: updatedCats });
                      setNewCategoryName('');
                    }
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Adicionar
                </button>
              </div>

              {/* Category tags/list */}
              <div className="flex flex-wrap gap-2 pt-2">
                {(formData.menuCategories || []).length > 0 ? (
                  (formData.menuCategories || []).map((cat: string, idx: number) => (
                    <div 
                      key={cat} 
                      className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-bold text-slate-700 shadow-sm"
                    >
                      <span>{cat}</span>

                      <div className="flex items-center gap-0.5 border-l border-slate-100 pl-1.5 ml-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            if (idx === 0) return;
                            const updatedCats = [...formData.menuCategories];
                            const temp = updatedCats[idx - 1];
                            updatedCats[idx - 1] = updatedCats[idx];
                            updatedCats[idx] = temp;
                            setFormData({ ...formData, menuCategories: updatedCats });
                          }}
                          className={cn(
                            "p-0.5 rounded hover:bg-slate-50 transition-colors",
                            idx === 0 ? "text-slate-200 cursor-not-allowed" : "text-slate-400 hover:text-slate-600 cursor-pointer"
                          )}
                          title="Mover para esquerda"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === (formData.menuCategories.length - 1)}
                          onClick={() => {
                            if (idx === formData.menuCategories.length - 1) return;
                            const updatedCats = [...formData.menuCategories];
                            const temp = updatedCats[idx + 1];
                            updatedCats[idx + 1] = updatedCats[idx];
                            updatedCats[idx] = temp;
                            setFormData({ ...formData, menuCategories: updatedCats });
                          }}
                          className={cn(
                            "p-0.5 rounded hover:bg-slate-50 transition-colors",
                            idx === (formData.menuCategories.length - 1) ? "text-slate-200 cursor-not-allowed" : "text-slate-400 hover:text-slate-600 cursor-pointer"
                          )}
                          title="Mover para direita"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const updatedCats = (formData.menuCategories || []).filter((c: string) => c !== cat);
                          // Clear the deleted category on any menu item using it
                          const updatedLayout = (formData.menuLayout || []).map((item: any) => {
                            if (item.category === cat) {
                              const { category, ...rest } = item;
                              return rest;
                            }
                            return item;
                          });
                          setFormData({ 
                            ...formData, 
                            menuCategories: updatedCats,
                            menuLayout: updatedLayout
                          });
                        }}
                        className="text-slate-400 hover:text-red-500 font-bold px-1 rounded hover:bg-slate-50 transition-colors cursor-pointer"
                        title={`Excluir separação "${cat}"`}
                      >
                        ×
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">Nenhuma separação criada. O menu será mostrado sem divisões.</p>
                )}
              </div>
            </div>
            
            <div className="space-y-4">
              {formData.menuLayout?.length > 0 ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(event) => {
                    const { active, over } = event;
                    if (active && over && active.id !== over.id) {
                      const oldIndex = formData.menuLayout.findIndex((item: any) => (item.originalId || item.id) === active.id);
                      const newIndex = formData.menuLayout.findIndex((item: any) => (item.originalId || item.id) === over.id);
                      const newLayout = arrayMove(formData.menuLayout, oldIndex, newIndex);
                      setFormData({ ...formData, menuLayout: newLayout });
                    }
                  }}
                >
                  <SortableContext
                    items={formData.menuLayout.map((item: any) => item.originalId || item.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="flex flex-col gap-3">
                      {formData.menuLayout.map((item: any, idx: number) => (
                        <SortableMenuItem
                          key={item.originalId || item.id}
                          item={item}
                          index={idx}
                          totalItems={formData.menuLayout.length}
                          menuCategories={formData.menuCategories || []}
                          onChange={(updatedItem) => {
                            const newLayout = [...formData.menuLayout];
                            newLayout[idx] = updatedItem;
                            setFormData({ ...formData, menuLayout: newLayout });
                          }}
                          onMoveUp={() => {
                            if (idx === 0) return;
                            const newLayout = [...formData.menuLayout];
                            const temp = newLayout[idx - 1];
                            newLayout[idx - 1] = newLayout[idx];
                            newLayout[idx] = temp;
                            setFormData({ ...formData, menuLayout: newLayout });
                          }}
                          onMoveDown={() => {
                            if (idx === formData.menuLayout.length - 1) return;
                            const newLayout = [...formData.menuLayout];
                            const temp = newLayout[idx + 1];
                            newLayout[idx + 1] = newLayout[idx];
                            newLayout[idx] = temp;
                            setFormData({ ...formData, menuLayout: newLayout });
                          }}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              ) : (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-slate-500 mb-4 font-medium">O layout do menu ainda não foi personalizado.</p>
                  <button 
                    onClick={() => {
                      const defaultLayout = [
                        { originalId: 'Home', label: 'Home', icon: 'Home', iconColor: 'white' },
                        { originalId: 'Onboarding', label: 'Onboarding', icon: 'Rocket', iconColor: 'white' },
                        { originalId: 'Pedidos', label: 'Pedidos', icon: 'ShoppingCart', iconColor: 'white' },
                        { originalId: 'Tarefas', label: 'Tarefas', icon: 'CheckSquare', iconColor: 'white' },
                        { originalId: 'Serviços Oficiais', label: 'Serviços Oficiais', icon: 'Wrench', iconColor: 'white' },
                        { originalId: 'Projetos', label: 'Projetos', icon: 'Layers', iconColor: 'white' },
                        { originalId: 'Downloads', label: 'Downloads', icon: 'Download', iconColor: 'white' },
                        { originalId: 'Manuais', label: 'Manuais', icon: 'BookOpen', iconColor: 'white' },
                        { originalId: 'Credenciais', label: 'Credenciais', icon: 'Badge', iconColor: 'white' },
                        { originalId: 'Convites', label: 'Convites', icon: 'Ticket', iconColor: 'white' },
                        { originalId: 'Coletor de Contatos', label: 'Coletor de Contatos', icon: 'Smartphone', iconColor: 'white' },
                        { originalId: 'Suporte', label: 'Suporte', icon: 'Headphones', iconColor: 'white' },
                        { originalId: 'Notificações', label: 'Notificações', icon: 'Bell', iconColor: 'white' }
                      ];
                      const updated = {...formData, menuLayout: defaultLayout}; setFormData(updated); onUpdateEvent(buildEventPayload(updated));
                    }}
                    className="bg-emerald-100 text-emerald-700 px-6 py-2 rounded-xl font-bold hover:bg-emerald-200 transition-colors cursor-pointer"
                  >
                    Gerar Layout Padrão
                  </button>
                </div>
              )}
            </div>
            
            {formData.menuLayout?.length > 0 && (
              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button 
                  onClick={() => {
                    handleSave();
                  }}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  Salvar Layout
                </button>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-onboarding') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <LayoutGrid className="text-emerald-500" /> Onboarding
                </h3>
                <p className="text-sm text-slate-500 mt-1">Configure os temas, vídeos ou PDFs que aparecerão na tela de Onboarding do Expositor.</p>
              </div>
              <button 
                onClick={() => {
                  setTempOnboarding({
                    title: { pt: '', en: '', es: '' },
                    details: { pt: '', en: '', es: '' },
                    type: 'video',
                    url: { pt: '', en: '', es: '' },
                    filters: { exhibitor: true, provider: false, locations: [], assemblyTypes: [], languages: ['pt', 'en', 'es'] }
                  });
                  setEditingOnboardingIndex(null);
                  setShowOnboardingModal(true);
                }}
                className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors shrink-0"
              >
                <Plus size={16} /> Incluir
              </button>
            </div>

            {(!formData.onboarding || formData.onboarding.length === 0) ? (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <LayoutGrid size={48} className="mx-auto text-slate-300 mb-4" />
                <h4 className="text-lg font-bold text-slate-700 mb-2">Nenhum item de Onboarding configurado</h4>
                <p className="text-slate-500">Clique em "Incluir" para adicionar o primeiro vídeo ou PDF.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.onboarding.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-2xl hover:border-emerald-200 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        {item.type === 'video' ? <ExternalLink size={24} /> : <FileText size={24} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-700">{item.title.pt || 'Sem título'}</h4>
                        <p className="text-xs text-slate-400 capitalize">{item.type} • {item.filters?.exhibitor ? 'Expositor' : ''} {item.filters?.provider ? 'Prestador' : ''}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => {
                          setTempOnboarding(item);
                          setEditingOnboardingIndex(idx);
                          setShowOnboardingModal(true);
                        }}
                        className="p-2 hover:bg-emerald-50 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors"
                      >
                        <Settings size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Tem certeza que deseja excluir este item?')) {
                            const newList = [...formData.onboarding];
                            newList.splice(idx, 1);
                            const updated = { ...formData, onboarding: newList };
                            setFormData(updated);
                            onUpdateEvent(buildEventPayload(updated));
                          }
                        }}
                        className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {formData.onboarding?.length > 0 && (
              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button 
                  onClick={() => {
                    handleSave();
                  }}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  Salvar Onboarding
                </button>
              </div>
            )}
          </div>

          {showOnboardingModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowOnboardingModal(false)} />
              
              <div className="bg-white w-full max-w-2xl rounded-[32px] overflow-hidden relative shadow-2xl animate-in fade-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 shrink-0">
                  <h3 className="text-xl font-bold text-slate-900">
                    {editingOnboardingIndex !== null ? 'Editar Onboarding' : 'Novo Onboarding'}
                  </h3>
                  <button onClick={() => setShowOnboardingModal(false)} className="text-slate-400 hover:text-slate-600 p-2">
                    <X size={24} />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto custom-scrollbar space-y-8 flex-1">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-slate-700">Tipo de Mídia</label>
                    <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                      <button
                        onClick={() => setTempOnboarding({...tempOnboarding, type: 'video'})}
                        className={cn("flex-1 py-3 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2", tempOnboarding.type === 'video' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700")}
                      >
                        <ExternalLink size={18} /> Embed Vídeo (YouTube)
                      </button>
                      <button
                        onClick={() => setTempOnboarding({...tempOnboarding, type: 'pdf'})}
                        className={cn("flex-1 py-3 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2", tempOnboarding.type === 'pdf' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700")}
                      >
                        <FileText size={18} /> Arquivo PDF
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-slate-700">Conteúdo (Multilíngue)</label>
                      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                        {['pt', 'en', 'es'].map(lang => (
                          <button
                            key={lang}
                            onClick={() => setActiveLanguage(lang as any)}
                            className={cn("px-3 py-1 rounded-md text-xs font-bold uppercase transition-all", activeLanguage === lang ? "bg-white text-emerald-600 shadow-sm" : "text-slate-400 hover:text-slate-600")}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {['pt', 'en', 'es'].map(lang => (
                      <div key={lang} className={cn("space-y-4", activeLanguage === lang ? "block" : "hidden")}>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Título ({lang})</label>
                          <input
                            type="text"
                            value={tempOnboarding.title[lang]}
                            onChange={(e) => setTempOnboarding({...tempOnboarding, title: { ...tempOnboarding.title, [lang]: e.target.value }})}
                            placeholder="Ex: Instruções de Montagem"
                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Detalhes ({lang})</label>
                          <textarea
                            value={tempOnboarding.details?.[lang] || ''}
                            onChange={(e) => setTempOnboarding({
                              ...tempOnboarding,
                              details: {
                                ...(tempOnboarding.details || { pt: '', en: '', es: '' }),
                                [lang]: e.target.value
                              }
                            })}
                            placeholder="Descreva os detalhes importantes para o expositor..."
                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 h-24 resize-none text-sm"
                          />
                        </div>

                        {tempOnboarding.type === 'video' ? (
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Link do YouTube ({lang})</label>
                            <input
                              type="text"
                              value={tempOnboarding.url[lang] || ''}
                              onChange={(e) => {
                                let val = e.target.value;
                                const iframeMatch = val.match(/<iframe.*?src=["'](.*?)["']/);
                                if (iframeMatch && iframeMatch[1]) {
                                  val = iframeMatch[1];
                                }
                                setTempOnboarding({...tempOnboarding, url: { ...tempOnboarding.url, [lang]: val }});
                              }}
                              placeholder="https://www.youtube.com/embed/..."
                              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                            <p className="text-xs text-slate-400">Use o link, ou cole o código &lt;iframe&gt; completo do YouTube.</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase">Arquivo PDF ({lang})</label>
                            <div className="w-full h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer" onClick={() => {
                              const url = prompt('Cole a URL do PDF:');
                              if (url) {
                                setTempOnboarding({...tempOnboarding, url: { ...tempOnboarding.url, [lang]: url }});
                              }
                            }}>
                              <div className="text-center">
                                <Download size={24} className="mx-auto text-slate-400 mb-2" />
                                <p className="text-sm font-bold text-slate-600">
                                  {tempOnboarding.url[lang] ? 'PDF Configurado (Clique para alterar)' : 'Clique para adicionar URL do PDF'}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Filtros */}
                  <div className="space-y-4 pt-6 border-t border-slate-100">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Público-Alvo (Filtros)</label>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={tempOnboarding.filters?.exhibitor !== false}
                            onChange={(e) => setTempOnboarding({...tempOnboarding, filters: {...tempOnboarding.filters, exhibitor: e.target.checked}})}
                            className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-500" 
                          />
                          <span className="text-sm font-medium text-slate-700">Expositor</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={tempOnboarding.filters?.provider || false}
                            onChange={(e) => setTempOnboarding({...tempOnboarding, filters: {...tempOnboarding.filters, provider: e.target.checked}})}
                            className="w-4 h-4 text-emerald-500 rounded focus:ring-emerald-500" 
                          />
                          <span className="text-sm font-medium text-slate-700">Prestador</span>
                        </label>
                      </div>
                      
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <label className="text-xs font-bold text-slate-500">Filtrar por Local</label>
                        {(() => {
                          const availableLocations = (formData.contrato?.locais || [])
                            .map((local: any) => typeof local === 'string' ? local : (local?.name || ''))
                            .filter(Boolean);
                          if (availableLocations.length === 0) {
                            return (
                              <p className="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-lg border border-amber-100 font-medium">
                                Nenhum local configurado na aba "Contratos". Adicione locais lá primeiro.
                              </p>
                            );
                          }
                          return (
                            <div className="flex flex-col gap-2 max-h-32 overflow-y-auto bg-white p-3 rounded-xl border border-slate-200">
                              {availableLocations.map((locName: string, i: number) => {
                                const isSelected = (tempOnboarding.filters?.locations || []).includes(locName);
                                return (
                                  <label key={i} className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                      type="checkbox" 
                                      checked={isSelected}
                                      onChange={(e) => {
                                        let currentLocs = tempOnboarding.filters?.locations || [];
                                        if (e.target.checked) {
                                          currentLocs = [...currentLocs, locName];
                                        } else {
                                          currentLocs = currentLocs.filter((l: string) => l !== locName);
                                        }
                                        setTempOnboarding({...tempOnboarding, filters: {...tempOnboarding.filters, locations: currentLocs}});
                                      }}
                                      className="w-3.5 h-3.5 text-emerald-500 rounded focus:ring-emerald-500" 
                                    />
                                    <span className="text-xs font-medium text-slate-700">{locName}</span>
                                  </label>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>

                      {formData.contrato?.tiposMontagem?.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 space-y-2">
                          <label className="text-xs font-bold text-slate-500">Filtrar por Tipo de Montagem</label>
                          <div className="flex flex-col gap-2 max-h-32 overflow-y-auto">
                            {formData.contrato.tiposMontagem.map((tm: any, i: number) => (
                              <label key={i} className="flex items-center gap-2 cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  checked={(tempOnboarding.filters?.assemblyTypes || []).includes(tm.name)}
                                  onChange={(e) => {
                                    let types = tempOnboarding.filters?.assemblyTypes || [];
                                    if (e.target.checked) types = [...types, tm.name];
                                    else types = types.filter((t: string) => t !== tm.name);
                                    setTempOnboarding({...tempOnboarding, filters: {...tempOnboarding.filters, assemblyTypes: types}});
                                  }}
                                  className="w-3.5 h-3.5 text-emerald-500 rounded focus:ring-emerald-500" 
                                />
                                <span className="text-xs font-medium text-slate-700">{tm.name}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-200">
                        <p className="text-xs font-bold text-slate-500 mb-2">Idiomas Recebedores:</p>
                        <div className="flex gap-2">
                          {['pt', 'en', 'es'].map(lang => (
                            <label key={lang} className="flex items-center gap-1.5 cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={(tempOnboarding.filters?.languages || ['pt', 'en', 'es']).includes(lang)}
                                onChange={(e) => {
                                  let langs = tempOnboarding.filters?.languages || ['pt', 'en', 'es'];
                                  if (e.target.checked) langs = [...langs, lang];
                                  else langs = langs.filter((l: string) => l !== lang);
                                  setTempOnboarding({...tempOnboarding, filters: {...tempOnboarding.filters, languages: langs}});
                                }}
                                className="w-3.5 h-3.5 text-emerald-500 rounded focus:ring-emerald-500" 
                              />
                              <span className="text-xs font-bold text-slate-600 uppercase">{lang}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-slate-100 flex gap-3 shrink-0">
                  <button 
                    onClick={() => setShowOnboardingModal(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={() => {
                      if (tempOnboarding.title.pt) {
                        const newList = [...(formData.onboarding || [])];
                        if (editingOnboardingIndex !== null) {
                          newList[editingOnboardingIndex] = tempOnboarding;
                        } else {
                          newList.push({
                            ...tempOnboarding,
                            id: Math.random().toString(36).substr(2, 9),
                            date: new Date().toLocaleDateString('pt-BR')
                          });
                        }
                        const updated = { ...formData, onboarding: newList };
                        setFormData(updated);
                        onUpdateEvent(buildEventPayload(updated));
                        setShowOnboardingModal(false);
                      } else {
                        alert('Preencha o título em português no mínimo.');
                      }
                    }}
                    className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20"
                  >
                    {editingOnboardingIndex !== null ? 'Salvar Alterações' : 'Criar Onboarding'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'settings-advanced-downloads') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Download className="text-blue-500" /> Downloads
              </h3>
              <button 
                onClick={() => {
                  setTempDownload({
                    title: { pt: '', en: '', es: '' },
                    files: { pt: null, en: null, es: null }
                  });
                  setEditingDownloadIndex(null);
                  setShowDownloadModal(true);
                }}
                className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
              >
                <Plus size={16} /> Incluir
              </button>
            </div>

            <div className="space-y-4">
              {formData.downloads && formData.downloads.length > 0 ? (
                formData.downloads.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-blue-200 hover:bg-white transition-all">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-blue-100 text-blue-600">
                      <Download size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900">{item.title.pt}</h4>
                      <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-wider">
                        Arquivo de Download
                      </p>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => {
                          setTempDownload(item);
                          setEditingDownloadIndex(idx);
                          setShowDownloadModal(true);
                        }}
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Settings size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          const newList = [...formData.downloads];
                          newList.splice(idx, 1);
                          setFormData({...formData, downloads: newList});
                          onUpdateEvent(buildEventPayload({...formData, downloads: newList}));
                        }}
                        className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                    <Download className="text-slate-200" size={32} />
                  </div>
                  <p className="text-slate-500 font-medium">Nenhum arquivo para download configurado ainda.</p>
                </div>
              )}
            </div>

            <AnimatePresence>
              {showDownloadModal && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-4xl rounded-[32px] p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Plus size={20} className="text-blue-500" /> {editingDownloadIndex !== null ? 'Editar Download' : 'Incluir Novo Download'}
                      </h3>
                      <button onClick={() => setShowDownloadModal(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                        <X size={20} />
                      </button>
                    </div>

                    <div className="space-y-8">
                      {(['pt', 'en', 'es'] as const).map(lang => (
                        <div key={lang} className="space-y-5 p-7 bg-slate-50 rounded-[28px] border border-slate-100 relative group/lang">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-sm",
                                lang === 'pt' ? "bg-emerald-500" : lang === 'en' ? "bg-blue-900" : "bg-red-600"
                              )}>
                                {lang.toUpperCase()}
                              </span>
                              <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider">
                                {lang === 'pt' ? 'Português' : lang === 'en' ? 'Inglês' : 'Espanhol'}
                              </h4>
                              {lang !== 'pt' && (
                                <button 
                                  onClick={() => {
                                    setTempDownload(prev => ({
                                      ...prev,
                                      title: { ...prev.title, [lang]: prev.title.pt }
                                    }));
                                  }}
                                  className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline ml-2"
                                >
                                  <Globe size={12} /> Traduzir do português
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Título do Arquivo ({lang.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={tempDownload.title[lang]}
                                onChange={(e) => setTempDownload({
                                  ...tempDownload, 
                                  title: { ...tempDownload.title, [lang]: e.target.value }
                                })}
                                className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                                placeholder={`Ex: Manual do Expositor (${lang.toUpperCase()})`}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 text-blue-600">Arquivo PDF ou Imagem</label>
                              <label className="flex flex-col items-center justify-center w-full min-h-[140px] bg-white border-2 border-dashed border-slate-200 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer group shadow-sm">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                  <Download className="w-10 h-10 mb-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
                                  <p className="text-sm text-slate-600 group-hover:text-blue-700 font-bold mb-1">
                                    {tempDownload.files[lang] ? 'Arquivo Selecionado' : 'Clique para selecionar o arquivo'}
                                  </p>
                                  <p className="text-xs text-slate-400">PDF, JPEG ou PNG. Máximo 10MB.</p>
                                  {tempDownload.files[lang] && (
                                    <div className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-xs font-bold flex items-center gap-2">
                                      <Check size={14} /> Arquivo Carregado
                                    </div>
                                  )}
                                </div>
                                <input 
                                  type="file" 
                                  className="hidden" 
                                  accept=".pdf,image/jpeg,image/png" 
                                  onChange={(e) => handleDownloadFileUpload(e, lang)}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-6 shrink-0 bg-white sticky bottom-0">
                      <button 
                        onClick={() => setShowDownloadModal(false)}
                        className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={() => {
                          if (tempDownload.title.pt) {
                            const newList = formData.downloads ? [...formData.downloads] : [];
                            if (editingDownloadIndex !== null) {
                              newList[editingDownloadIndex] = tempDownload;
                            } else {
                              newList.push({
                                ...tempDownload,
                                id: Math.random().toString(36).substr(2, 9),
                                date: new Date().toLocaleDateString('pt-BR')
                              });
                            }
                            setFormData({...formData, downloads: newList});
                            onUpdateEvent(buildEventPayload({...formData, downloads: newList}));
                            setShowDownloadModal(false);
                            setShowSuccess(true);
                          }
                        }}
                        className="flex-1 py-4 bg-[#00D26A] text-white rounded-2xl font-bold hover:bg-[#00B85C] transition-all"
                      >
                        Salvar Download
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-formularios') {
      if (formData.forms.length > 0 && !showFormSelector && !selectedFormType) {
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Formulários e Credenciais</h2>
                <p className="text-slate-500">Gerencie os formulários ativos do seu manual</p>
              </div>
              <button 
                onClick={() => {
                  setEditingFormId(null);
                  setWizardData({
                    name: { pt: '', en: '', es: '' },
                    explanationText: { pt: '', en: '', es: '' },
                    deadline: '',
                    isRequired: null,
                    fillFormat: null,
                    activation: null,
                    montagemTypes: [],
                    locations: [],
                    hasFee: null,
                    serviceTypes: [],
                    officialAssembler: { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' },
                    officialAssemblers: [],
                    credentials: [],
                    fees: [],
                    requiresApproval: 'NÃO',
                    products: [],
                    uploadType: 'PDF',
                    maxWeightMb: '5',
                    hasDataFields: null,
                    dataFields: []
                  });
                  setShowFormSelector(true);
                }}
                className="flex items-center gap-2 bg-[#00D26A] text-white px-6 py-3 rounded-2xl font-bold hover:bg-[#00B85C] transition-all shadow-lg"
              >
                <Plus size={18} /> Incluir Novo
              </button>
            </div>

            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={(event) => {
                const { active, over } = event;
                if (over && active.id !== over.id) {
                  const oldIndex = formData.forms.findIndex((f: any) => f.id === active.id);
                  const newIndex = formData.forms.findIndex((f: any) => f.id === over.id);
                  const newForms = arrayMove(formData.forms, oldIndex, newIndex);
                  const updatedData = { ...formData, forms: newForms };
                  setFormData(updatedData);
                  onUpdateEvent(buildEventPayload(updatedData));
                }
              }}
            >
              <SortableContext items={formData.forms.map((f: any) => f.id)} strategy={verticalListSortingStrategy}>
                <div className="flex flex-col gap-4">
                  {formData.forms.map((form: any) => (
                    <SortableFormItem
                      key={form.id}
                      form={form}
                      onEdit={() => {
                        const formTypes = [
                          { id: 'credenciais', title: 'Credenciais', desc: 'Solicite credenciais para sua equipe e...', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                          { id: 'prestador-servico', title: 'Indicação de prestador de serviço', desc: 'Indique o prestador responsável pelo...', icon: UserCog, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                          { id: 'credenciamento-montadora', title: 'Credenciamento de Montadora', desc: 'Credencie a montadora responsável...', icon: Building2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                          { id: 'produtos', title: 'Serviços', desc: 'Contrate serviços adicionais.', icon: LayoutGrid, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                          { id: 'produtos_novos', title: 'Produtos', desc: 'Contrate produtos adicionais.', icon: LayoutGrid, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                          { id: 'taxas', title: 'Taxas', desc: 'Consulte e realize o pagamento de taxa...', icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                          { id: 'dados-uploads', title: 'Dados e Uploads', desc: 'Crie formulários com perguntas, respost...', icon: ClipboardList, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                        ];
                        const type = formTypes.find(t => t.id === form.type) || formTypes[0];
                        setEditingFormId(form.id);
                        setWizardData({
                          name: { ...form.name },
                          explanationText: form.explanationText ? { ...form.explanationText } : { pt: '', en: '', es: '' },
                          deadline: form.deadline,
                          isRequired: form.isRequired,
                          fillFormat: form.fillFormat || null,
                          activation: form.activation,
                          montagemTypes: [...(form.montagemTypes || [])],
                          locations: [...(form.locations || [])],
                          hasFee: form.hasFee,
                          serviceTypes: [...(form.serviceTypes || [])],
                          officialAssembler: form.officialAssembler || { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' },
                          officialAssemblers: form.officialAssemblers || (form.officialAssembler && form.officialAssembler.cnpj ? [form.officialAssembler] : []),
                          credentials: [...(form.credentials || [])],
                          fees: [...(form.fees || [])],
                          requiresApproval: form.requiresApproval || 'NÃO',
                          products: [...(form.products || [])],
                          uploadType: form.uploadType || 'PDF',
                          maxWeightMb: form.maxWeightMb || '5',
                          hasDataFields: form.hasDataFields !== undefined ? form.hasDataFields : null,
                          dataFields: [...(form.dataFields || [])]
                        });
                        setSelectedFormType(type);
                      }}
                      onDelete={() => {
                        const newList = formData.forms.filter((f: any) => f.id !== form.id);
                        const updatedData = { ...formData, forms: newList };
                        setFormData(updatedData);
                        onUpdateEvent(buildEventPayload(updatedData));
                      }}
                      onDuplicate={() => {
                        setDuplicatingForm(form);
                        setDuplicatedFormName(`${form.name.pt} (Cópia)`);
                      }}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        );
      }

      if (selectedFormType) {
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => {
                    setSelectedFormType(null);
                    setEditingFormId(null);
                  }}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
                >
                  <ChevronRight className="rotate-180" size={24} />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{editingFormId ? 'Editar' : 'Configurar'} {selectedFormType.title}</h2>
                  <p className="text-slate-500 text-sm">{editingFormId ? 'Atualize as etapas abaixo' : 'Preencha as etapas abaixo'} para configurar seu formulário</p>
                </div>
              </div>
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", selectedFormType.bg, selectedFormType.color)}>
                <selectedFormType.icon size={24} />
              </div>
            </div>

            <div className="space-y-6">
              {/* Step 1: Nome */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">1</span>
                    Qual o nome deste formulário?
                  </h3>
                  {wizardData.name.pt && <Check className="text-emerald-500" size={20} />}
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-8 h-6 rounded bg-[#00D26A] text-white flex items-center justify-center text-[10px] font-bold">PT</span>
                      <label className="text-xs font-bold text-slate-400 uppercase">Português (Obrigatório)</label>
                    </div>
                    <input 
                      type="text" 
                      value={wizardData.name.pt}
                      onChange={(e) => setWizardData(prev => ({...prev, name: {...prev.name, pt: e.target.value}}))}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                      placeholder=""
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-6 rounded bg-[#003366] text-white flex items-center justify-center text-[10px] font-bold">EN</span>
                        <label className="text-xs font-bold text-slate-400 uppercase">Inglês</label>
                      </div>
                      {wizardData.name.pt && (
                        <button 
                          type="button"
                          onClick={() => handleTranslateWizard('en')}
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                        >
                          Traduzir do Português
                        </button>
                      )}
                    </div>
                    <input 
                      type="text" 
                      value={wizardData.name.en}
                      onChange={(e) => setWizardData(prev => ({...prev, name: {...prev.name, en: e.target.value}}))}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                      placeholder=""
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-6 rounded bg-[#E30613] text-white flex items-center justify-center text-[10px] font-bold">ES</span>
                        <label className="text-xs font-bold text-slate-400 uppercase">Espanhol</label>
                      </div>
                      {wizardData.name.pt && (
                        <button 
                          type="button"
                          onClick={() => handleTranslateWizard('es')}
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                        >
                          Traduzir do Português
                        </button>
                      )}
                    </div>
                    <input 
                      type="text" 
                      value={wizardData.name.es}
                      onChange={(e) => setWizardData(prev => ({...prev, name: {...prev.name, es: e.target.value}}))}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                      placeholder=""
                    />
                  </div>

                  {/* Explanation/Alert Text */}
                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Texto de explicação/alerta para esse formulário</h4>
                      <p className="text-xs text-slate-400 mt-1">Caso você preencha este texto, ele aparecerá em destaque em um bloco antes dos itens de preenchimento do formulário pelo expositor.</p>
                    </div>

                    <div className="space-y-4">
                      {/* PT */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-8 h-6 rounded bg-[#00D26A] text-white flex items-center justify-center text-[10px] font-bold">PT</span>
                          <label className="text-xs font-bold text-slate-400 uppercase">Português</label>
                        </div>
                        <textarea 
                          rows={3}
                          value={wizardData.explanationText?.pt || ''}
                          onChange={(e) => setWizardData(prev => ({...prev, explanationText: {...(prev.explanationText || {pt:'',en:'',es:''}), pt: e.target.value}}))}
                          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-800"
                          placeholder="Ex: Por favor, leia atentamente as regras de credenciamento..."
                        />
                      </div>

                      {/* EN */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-6 rounded bg-[#003366] text-white flex items-center justify-center text-[10px] font-bold">EN</span>
                            <label className="text-xs font-bold text-slate-400 uppercase">Inglês</label>
                          </div>
                          {wizardData.explanationText?.pt && (
                            <button 
                              type="button"
                              onClick={() => handleTranslateExplanation('en')}
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                            >
                              Traduzir do Português
                            </button>
                          )}
                        </div>
                        <textarea 
                          rows={3}
                          value={wizardData.explanationText?.en || ''}
                          onChange={(e) => setWizardData(prev => ({...prev, explanationText: {...(prev.explanationText || {pt:'',en:'',es:''}), en: e.target.value}}))}
                          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-800"
                          placeholder=""
                        />
                      </div>

                      {/* ES */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-6 rounded bg-[#E30613] text-white flex items-center justify-center text-[10px] font-bold">ES</span>
                            <label className="text-xs font-bold text-slate-400 uppercase">Espanhol</label>
                          </div>
                          {wizardData.explanationText?.pt && (
                            <button 
                              type="button"
                              onClick={() => handleTranslateExplanation('es')}
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                            >
                              Traduzir do Português
                            </button>
                          )}
                        </div>
                        <textarea 
                          rows={3}
                          value={wizardData.explanationText?.es || ''}
                          onChange={(e) => setWizardData(prev => ({...prev, explanationText: {...(prev.explanationText || {pt:'',en:'',es:''}), es: e.target.value}}))}
                          className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-800"
                          placeholder=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Step 2: Data Limite */}
              {wizardData.name.pt && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">2</span>
                      Qual a data limite para o preenchimento deste formulário?
                    </h3>
                    {wizardData.deadline && <Check className="text-emerald-500" size={20} />}
                  </div>
                  <div className="max-w-xs">
                    <input 
                      type="date" 
                      value={wizardData.deadline}
                      onChange={(e) => setWizardData(prev => ({...prev, deadline: e.target.value}))}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 3: Obrigatório */}
              {wizardData.deadline && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">3</span>
                      O preenchimento deste formulário é obrigatório para o expositor?
                    </h3>
                    {wizardData.isRequired !== null && <Check className="text-emerald-500" size={20} />}
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, isRequired: true}))}
                      className={cn(
                        "flex-1 p-4 rounded-2xl border font-bold transition-all",
                        wizardData.isRequired === true ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-500"
                      )}
                    >
                      Sim, é obrigatório
                    </button>
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, isRequired: false}))}
                      className={cn(
                        "flex-1 p-4 rounded-2xl border font-bold transition-all",
                        wizardData.isRequired === false ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-100 text-slate-500"
                      )}
                    >
                      Não, é opcional
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Formato de preenchimento */}
              {wizardData.isRequired !== null && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">3B</span>
                      Qual o formato de preenchimento desse formulário?
                    </h3>
                    {wizardData.fillFormat !== null && <Check className="text-emerald-500" size={20} />}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, fillFormat: 'unico'}))}
                      className={cn(
                        "p-4 rounded-2xl border transition-all text-left",
                        wizardData.fillFormat === 'unico' ? "bg-emerald-50 border-emerald-500" : "bg-white border-slate-200 hover:border-emerald-300"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={cn("w-4 h-4 rounded-full border-2", wizardData.fillFormat === 'unico' ? "border-emerald-500 bg-emerald-500" : "border-slate-300")} />
                        <span className={cn("font-bold", wizardData.fillFormat === 'unico' ? "text-emerald-900" : "text-slate-700")}>Preenchimento único</span>
                      </div>
                      <p className={cn("text-xs leading-relaxed", wizardData.fillFormat === 'unico' ? "text-emerald-700" : "text-slate-500")}>
                        Após o preenchimento, este formulário não pode mais ser acessado pelo expositor.
                      </p>
                    </button>
                    
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, fillFormat: 'multiplo'}))}
                      className={cn(
                        "p-4 rounded-2xl border transition-all text-left",
                        wizardData.fillFormat === 'multiplo' ? "bg-emerald-50 border-emerald-500" : "bg-white border-slate-200 hover:border-emerald-300"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={cn("w-4 h-4 rounded-full border-2", wizardData.fillFormat === 'multiplo' ? "border-emerald-500 bg-emerald-500" : "border-slate-300")} />
                        <span className={cn("font-bold", wizardData.fillFormat === 'multiplo' ? "text-emerald-900" : "text-slate-700")}>Preenchimento múltiplo</span>
                      </div>
                      <p className={cn("text-xs leading-relaxed", wizardData.fillFormat === 'multiplo' ? "text-emerald-700" : "text-slate-500")}>
                        Após finalizar, o sistema possibilita um novo preenchimento para adesão de mais itens.
                      </p>
                    </button>

                    <button 
                      onClick={() => setWizardData(prev => ({...prev, fillFormat: 'desativado'}))}
                      className={cn(
                        "p-4 rounded-2xl border transition-all text-left",
                        wizardData.fillFormat === 'desativado' ? "bg-red-50 border-red-500" : "bg-white border-slate-200 hover:border-red-300"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={cn("w-4 h-4 rounded-full border-2", wizardData.fillFormat === 'desativado' ? "border-red-500 bg-red-500" : "border-slate-300")} />
                        <span className={cn("font-bold", wizardData.fillFormat === 'desativado' ? "text-red-900" : "text-slate-700")}>Formulário desativado</span>
                      </div>
                      <p className={cn("text-xs leading-relaxed", wizardData.fillFormat === 'desativado' ? "text-red-700" : "text-slate-500")}>
                        Este formulário não aparecerá para nenhum expositor.
                      </p>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Para Dados e Uploads: Parâmetro de Aprovação */}
              {wizardData.isRequired !== null && wizardData.fillFormat !== null && selectedFormType.id === 'dados-uploads' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">3C</span>
                      Este formulário quando preenchido pelo expositor, passará por aprovação?
                    </h3>
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      type="button"
                      onClick={() => setWizardData(prev => ({...prev, requiresApproval: 'SIM'}))}
                      className={cn(
                        "flex-1 p-4 rounded-2xl border font-bold transition-all",
                        wizardData.requiresApproval === 'SIM' ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-500"
                      )}
                    >
                      SIM, passará por aprovação
                    </button>
                    <button 
                      type="button"
                      onClick={() => setWizardData(prev => ({...prev, requiresApproval: 'NÃO'}))}
                      className={cn(
                        "flex-1 p-4 rounded-2xl border font-bold transition-all",
                        wizardData.requiresApproval === 'NÃO' ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-100 text-slate-500"
                      )}
                    >
                      NÃO, aprovação automática
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Visibilidade */}
              {wizardData.isRequired !== null && wizardData.fillFormat !== null && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">4</span>
                      Como deseja mostrar esse formulário?
                    </h3>
                    {wizardData.activation !== null && <Check className="text-emerald-500" size={20} />}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, activation: 'all'}))}
                      className={cn(
                        "p-6 rounded-3xl border text-left transition-all space-y-2",
                        wizardData.activation === 'all' ? "bg-emerald-50 border-emerald-500" : "bg-slate-50 border-slate-100"
                      )}
                    >
                      <h4 className={cn("font-bold", wizardData.activation === 'all' ? "text-emerald-700" : "text-slate-900")}>Mostrar para todos</h4>
                      <p className="text-xs text-slate-500">Todos os expositores verão este formulário automaticamente.</p>
                    </button>
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, activation: 'manual'}))}
                      className={cn(
                        "p-6 rounded-3xl border text-left transition-all space-y-2",
                        wizardData.activation === 'manual' ? "bg-emerald-50 border-emerald-500" : "bg-slate-50 border-slate-100"
                      )}
                    >
                      <h4 className={cn("font-bold", wizardData.activation === 'manual' ? "text-emerald-700" : "text-slate-900")}>Ativação Manual</h4>
                      <p className="text-xs text-slate-500">Você ativará manualmente para cada expositor que deve preenchê-lo.</p>
                    </button>
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, activation: 'tiposMontagem'}))}
                      className={cn(
                        "p-6 rounded-3xl border text-left transition-all space-y-2",
                        wizardData.activation === 'tiposMontagem' ? "bg-emerald-50 border-emerald-500" : "bg-slate-50 border-slate-100"
                      )}
                    >
                      <h4 className={cn("font-bold", wizardData.activation === 'tiposMontagem' ? "text-emerald-700" : "text-slate-900")}>Por tipo de montagem e/ou local</h4>
                      <p className="text-xs text-slate-500">Selecione os tipos de montagem e/ou locais do evento que devem ver o formulário.</p>
                    </button>
                  </div>
                  {wizardData.activation === 'tiposMontagem' && (
                    <div className="pt-4 border-t border-slate-100 space-y-6">
                      {/* Section 1: Assembly Types */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-900">Selecione os tipos de montagem:</h4>
                        {formData.contrato?.tiposMontagem && formData.contrato.tiposMontagem.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {formData.contrato.tiposMontagem.map((tipo, idx) => {
                              const isSelected = wizardData.montagemTypes?.includes(tipo.name);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    setWizardData(prev => {
                                      const currentTypes = prev.montagemTypes || [];
                                      if (isSelected) {
                                        return { ...prev, montagemTypes: currentTypes.filter(t => t !== tipo.name) };
                                      } else {
                                        return { ...prev, montagemTypes: [...currentTypes, tipo.name] };
                                      }
                                    });
                                  }}
                                  className={cn(
                                    "px-4 py-2 rounded-xl text-sm font-bold border transition-all flex items-center gap-2",
                                    isSelected ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-white border-slate-200 text-slate-600 hover:border-emerald-300"
                                  )}
                                >
                                  <div className={cn("w-4 h-4 rounded border flex items-center justify-center", isSelected ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300")}>
                                    {isSelected && <Check size={12} />}
                                  </div>
                                  {tipo.name}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
                            <AlertCircle className="text-amber-500" size={20} />
                            <p className="text-sm font-medium text-amber-800">Você ainda não configurou nenhum tipo de montagem na aba "Contratos".</p>
                          </div>
                        )}
                      </div>

                      {/* Section 2: Assembly Locations */}
                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <h4 className="text-sm font-bold text-slate-900">Selecione os locais de montagem do evento:</h4>
                        {formData.contrato?.locais && formData.contrato.locais.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {formData.contrato.locais.filter(Boolean).map((local, idx) => {
                              const localVal = typeof local === 'string' ? local : (local?.name || '');
                              const isSelected = wizardData.locations?.includes(localVal);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    setWizardData(prev => {
                                      const currentLocs = prev.locations || [];
                                      if (isSelected) {
                                        return { ...prev, locations: currentLocs.filter(l => l !== localVal) };
                                      } else {
                                        return { ...prev, locations: [...currentLocs, localVal] };
                                      }
                                    });
                                  }}
                                  className={cn(
                                    "px-4 py-2 rounded-xl text-sm font-bold border transition-all flex items-center gap-2",
                                    isSelected ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-white border-slate-200 text-slate-600 hover:border-emerald-300"
                                  )}
                                >
                                  <div className={cn("w-4 h-4 rounded border flex items-center justify-center", isSelected ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300")}>
                                    {isSelected && <Check size={12} />}
                                  </div>
                                  {localVal}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
                            <AlertCircle className="text-amber-500" size={20} />
                            <p className="text-sm font-medium text-amber-800">Você ainda não configurou nenhum local de montagem na aba "Contratos".</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 5: Tipos de Prestadores (Only for prestador-servico/credenciamento-montadora) */}
              {['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && (wizardData.activation !== null && (wizardData.activation !== 'tiposMontagem' || wizardData.montagemTypes.length > 0 || (wizardData.locations && wizardData.locations.length > 0))) && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">5</span>
                      {selectedFormType.id === 'credenciamento-montadora' 
                        ? 'O expositor poderá contratar os serviços de:' 
                        : 'Quais os tipos de prestadores o expositor poderá incluir nesse formulário?'}
                    </h3>
                    {wizardData.serviceTypes.length > 0 && <Check className="text-emerald-500" size={20} />}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {(selectedFormType.id === 'credenciamento-montadora' ? [
                      'Montadora Oficial',
                      'Montadora Terceirizada',
                      'Montagem própria'
                    ] : [
                      'Prestador de serviço', 
                      'Limpeza terceirizada', 
                      'Buffet', 
                      'Comunicação visual', 
                      'Recepcionista'
                    ]).map(service => (
                      <button 
                        key={service}
                        onClick={() => {
                          const exists = wizardData.serviceTypes.includes(service);
                          const newList = exists 
                            ? wizardData.serviceTypes.filter(s => s !== service)
                            : [...wizardData.serviceTypes, service];
                          setWizardData(prev => ({ ...prev, serviceTypes: newList }));
                        }}
                        className={cn(
                          "px-6 py-3 rounded-2xl border font-bold transition-all",
                          wizardData.serviceTypes.includes(service)
                            ? "bg-[#00D26A] border-[#00D26A] text-white shadow-lg shadow-emerald-200" 
                            : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100"
                        )}
                      >
                        {service}
                      </button>
                    ))}
                  </div>

                  {selectedFormType.id === 'credenciamento-montadora' && wizardData.serviceTypes.includes('Montadora Oficial') && (
                    <div className="mt-8 p-6 bg-slate-50 border border-slate-100 rounded-[24px] space-y-4">
                      <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-3">Prestador Oficial</h4>
                      <p className="text-sm text-slate-500 mb-4">Selecione uma Montadora Oficial cadastrada ou informe um novo CNPJ para cadastrá-la.</p>
                      
                      {/* Linked assemblers list */}
                      {(() => {
                        const currentList = wizardData.officialAssemblers || (wizardData.officialAssembler && wizardData.officialAssembler.cnpj ? [wizardData.officialAssembler] : []);
                        if (currentList.length === 0) return null;
                        return (
                          <div className="space-y-3 mb-6 bg-white p-4 border border-slate-100 rounded-2xl animate-in fade-in duration-300">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Montadoras Oficiais Vinculadas a este Formulário ({currentList.length})</label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {currentList.map((assembler: any, idx: number) => (
                                <div key={assembler.cnpj || assembler.id || idx} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-sm relative overflow-hidden group">
                                  <div className="flex-1 min-w-0 pr-4">
                                    <p className="font-bold text-slate-800 text-sm truncate">{assembler.nomeFantasia || assembler.razaoSocial || 'Sem Nome'}</p>
                                    <p className="text-[10px] text-slate-500 font-mono">CNPJ/CPF: {assembler.cnpj}</p>
                                    <p className="text-[10px] text-slate-400 truncate">{assembler.endereco || 'Sem endereço'}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const filtered = currentList.filter((_, i) => i !== idx);
                                      setWizardData(prev => ({
                                        ...prev,
                                        officialAssemblers: filtered,
                                        officialAssembler: filtered[0] || { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' }
                                      }));
                                    }}
                                    className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors shrink-0"
                                    title="Remover Vinculação"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                      
                      {(() => {
                        const allProviders = providersList;
                        const officialProviders = allProviders.filter((p: any) => p.oficialEmEventos && p.oficialEmEventos.includes(event?.id));
                        return (
                          <div className="space-y-4">
                            <select 
                              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                              value={wizardData.officialAssembler?.cnpj || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val) {
                                  const selected = allProviders.find((p: any) => p.cnpj === val || p.id === val);
                                  if (selected) {
                                    setWizardData(prev => ({
                                      ...prev,
                                      officialAssembler: { 
                                        cnpj: selected.cnpj || selected.id,
                                        nomeFantasia: selected.nomeFantasia,
                                        razaoSocial: selected.razaoSocial,
                                        cep: selected.cep,
                                        endereco: selected.endereco,
                                        numero: selected.numero,
                                        complemento: selected.complemento,
                                        bairro: selected.bairro,
                                        uf: selected.uf,
                                        pais: selected.pais,
                                        celular: selected.celular,
                                        email: selected.email || selected.contatoEmail
                                      }
                                    }));
                                  } else {
                                    setWizardData(prev => ({ ...prev, officialAssembler: { cnpj: val } }));
                                  }
                                } else {
                                  setWizardData(prev => ({ ...prev, officialAssembler: {} }));
                                }
                              }}
                            >
                              <option value="">-- Selecione ou digite um novo abaixo --</option>
                              {allProviders.map((p: any) => (
                                <option key={p.id} value={p.cnpj || p.id}>{p.nomeFantasia || p.razaoSocial} ({p.cnpj || 'Sem CNPJ'})</option>
                              ))}
                            </select>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CNPJ / CPF</label>
                                <input 
                                  type="text" 
                                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                  placeholder="00.000.000/0000-00"
                                  value={wizardData.officialAssembler?.cnpj || ''}
                                  onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, cnpj: e.target.value } }))}
                                />
                              </div>
                              {wizardData.officialAssembler?.cnpj && (
                                <>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nome Fantasia</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.nomeFantasia || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, nomeFantasia: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Razão Social</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.razaoSocial || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, razaoSocial: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CEP</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.cep || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, cep: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="md:col-span-2 space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Endereço</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.endereco || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, endereco: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Número</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.numero || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, numero: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Complemento</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.complemento || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, complemento: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bairro</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.bairro || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, bairro: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">UF</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.uf || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, uf: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">País</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.pais || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, pais: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Celular</label>
                                    <input 
                                      type="text" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.celular || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, celular: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">E-mail</label>
                                    <input 
                                      type="email" 
                                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={wizardData.officialAssembler?.email || ''}
                                      onChange={(e) => setWizardData(prev => ({ ...prev, officialAssembler: { ...prev.officialAssembler, email: e.target.value } }))}
                                    />
                                  </div>
                                  <div className="md:col-span-2 pt-4">
                                    <div className="flex gap-3">
                                      <button 
                                        type="button"
                                        onClick={() => {
                                          if (!wizardData.officialAssembler?.cnpj) {
                                            return;
                                          }
                                          const providers = [...providersList];
                                          const existingIndex = providers.findIndex((p: any) => p.cnpj === wizardData.officialAssembler?.cnpj || p.id === wizardData.officialAssembler?.cnpj);
                                          
                                          let updatedAssembler = { ...wizardData.officialAssembler };
                                          
                                          if (existingIndex !== -1) {
                                            const existing = providers[existingIndex];
                                            const oficialEmEventos = existing.oficialEmEventos || [];
                                            if (!oficialEmEventos.includes(event?.id)) {
                                              oficialEmEventos.push(event?.id);
                                            }
                                            providers[existingIndex] = {
                                              ...existing,
                                              ...updatedAssembler,
                                              oficialEmEventos
                                            };
                                          } else {
                                            const newId = Date.now().toString();
                                            updatedAssembler = {
                                              ...updatedAssembler,
                                              id: newId,
                                              cnpj: updatedAssembler.cnpj || newId,
                                              oficialEmEventos: [event?.id]
                                            };
                                            providers.push(updatedAssembler);
                                          }
                                          localStorage.setItem('workspaceProviders', JSON.stringify(providers));
                                          setProvidersList(providers);
                                          
                                          const currentList = wizardData.officialAssemblers || (wizardData.officialAssembler && wizardData.officialAssembler.cnpj ? [wizardData.officialAssembler] : []);
                                          const alreadyAddedIndex = currentList.findIndex((a: any) => a.cnpj === updatedAssembler.cnpj);
                                          let newList = [...currentList];
                                          if (alreadyAddedIndex !== -1) {
                                            newList[alreadyAddedIndex] = updatedAssembler;
                                          } else {
                                            newList.push(updatedAssembler);
                                          }

                                          setWizardData(prev => ({
                                            ...prev,
                                            officialAssemblers: newList,
                                            officialAssembler: { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' }
                                          }));

                                          setShowAssemblerSuccess(true);
                                          setTimeout(() => {
                                            setShowAssemblerSuccess(false);
                                          }, 3000);
                                        }}
                                        disabled={!wizardData.officialAssembler?.cnpj}
                                        className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-md shadow-emerald-500/10"
                                      >
                                        Gravar Montadora Oficial
                                      </button>
                                      
                                      {wizardData.officialAssembler?.cnpj && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setWizardData(prev => ({
                                              ...prev,
                                              officialAssembler: { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' }
                                            }));
                                          }}
                                          className="px-4 py-4 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-700 font-bold rounded-xl transition-colors"
                                          title="Limpar campos para nova montadora"
                                        >
                                          Limpar
                                        </button>
                                      )}
                                    </div>
                                    {showAssemblerSuccess && (
                                      <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold rounded-xl flex items-center justify-center gap-2">
                                        <Check size={16} /> Montadora Oficial salva com sucesso!
                                      </div>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 5: Configurações de Dados e Uploads (Only for dados-uploads) */}
              {selectedFormType.id === 'dados-uploads' && (wizardData.activation !== null && (wizardData.activation !== 'tiposMontagem' || wizardData.montagemTypes.length > 0 || (wizardData.locations && wizardData.locations.length > 0))) && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-8"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">5</span>
                      Configurações do Upload e Formulário
                    </h3>
                  </div>

                  {/* 1. Tipo de Upload */}
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Qual o tipo de upload?</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {['PDF', 'Imagem', 'Ambos'].map((typeOption) => (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => setWizardData(prev => ({ ...prev, uploadType: typeOption as any }))}
                          className={cn(
                            "p-4 rounded-2xl border font-bold text-left transition-all",
                            wizardData.uploadType === typeOption ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                          )}
                        >
                          <p className="font-bold">{typeOption === 'Imagem' ? 'Imagem (JPEG, PNG)' : typeOption === 'Ambos' ? 'Ambos (PDF, JPEG, PNG)' : 'Apenas PDF'}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Peso */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Tamanho Máximo Permitido por Arquivo (MB)</label>
                    <input 
                      type="number" 
                      min="1"
                      className="w-full max-w-xs px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-medium text-slate-900" 
                      placeholder="Ex: 5"
                      value={wizardData.maxWeightMb || ''}
                      onChange={(e) => setWizardData(prev => ({ ...prev, maxWeightMb: e.target.value }))}
                    />
                  </div>

                  {/* 3. Haverá preenchimento de dados? */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Haverá preenchimento de dados/perguntas adicionais?</label>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setWizardData(prev => ({ ...prev, hasDataFields: true }))}
                        className={cn(
                          "flex-1 py-4 rounded-2xl border font-bold transition-all",
                          wizardData.hasDataFields === true ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                        )}
                      >
                        Sim
                      </button>
                      <button
                        type="button"
                        onClick={() => setWizardData(prev => ({ ...prev, hasDataFields: false, dataFields: [] }))}
                        className={cn(
                          "flex-1 py-4 rounded-2xl border font-bold transition-all",
                          wizardData.hasDataFields === false ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                        )}
                      >
                        Não
                      </button>
                    </div>
                  </div>

                  {/* 4. Lista de campos se Sim */}
                  {wizardData.hasDataFields === true && (
                    <div className="space-y-6 pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Campos do Formulário</label>
                        <button
                          type="button"
                          onClick={() => setWizardData(prev => ({
                            ...prev,
                            dataFields: [
                              ...prev.dataFields,
                              {
                                id: Math.random().toString(36).substr(2, 9),
                                type: 'text',
                                name: { pt: '', en: '', es: '' },
                                isMandatory: false,
                                isActive: true
                              }
                            ]
                          }))}
                          className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl font-bold text-sm transition-all flex items-center gap-1.5"
                        >
                          <Plus size={16} /> Adicionar Campo
                        </button>
                      </div>

                      {wizardData.dataFields.length === 0 ? (
                        <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-100">
                          Nenhum campo adicionado. Clique em "Adicionar Campo" acima para configurar perguntas.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {wizardData.dataFields.map((field: any, index: number) => (
                            <div key={field.id || index} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 relative space-y-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setWizardData(prev => ({
                                    ...prev,
                                    dataFields: prev.dataFields.filter((_, i) => i !== index)
                                  }));
                                }}
                                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </button>

                              <p className="font-bold text-slate-700 text-sm">Campo #{index + 1}</p>

                              {/* Pergunta em PT */}
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 uppercase block">Pergunta (PT)</label>
                                <input
                                  type="text"
                                  placeholder="Ex: Nome Completo"
                                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500/20"
                                  value={field.name?.pt || ''}
                                  onChange={(e) => {
                                    const text = e.target.value;
                                    setWizardData(prev => {
                                      const dataFields = [...prev.dataFields];
                                      dataFields[index] = { ...dataFields[index], name: { ...dataFields[index].name, pt: text } };
                                      return { ...prev, dataFields };
                                    });
                                  }}
                                />
                              </div>

                              {/* Tradução EN / ES */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Pergunta (EN)</label>
                                    <button 
                                      type="button" 
                                      onClick={() => handleTranslateDataField(index, 'en')} 
                                      className="text-[10px] font-bold text-emerald-600 hover:underline"
                                    >
                                      Traduzir
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                    value={field.name?.en || ''}
                                    onChange={(e) => {
                                      const text = e.target.value;
                                      setWizardData(prev => {
                                        const dataFields = [...prev.dataFields];
                                        dataFields[index] = { ...dataFields[index], name: { ...dataFields[index].name, en: text } };
                                        return { ...prev, dataFields };
                                      });
                                    }}
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Pergunta (ES)</label>
                                    <button 
                                      type="button" 
                                      onClick={() => handleTranslateDataField(index, 'es')} 
                                      className="text-[10px] font-bold text-emerald-600 hover:underline"
                                    >
                                      Traduzir
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                    value={field.name?.es || ''}
                                    onChange={(e) => {
                                      const text = e.target.value;
                                      setWizardData(prev => {
                                        const dataFields = [...prev.dataFields];
                                        dataFields[index] = { ...dataFields[index], name: { ...dataFields[index].name, es: text } };
                                        return { ...prev, dataFields };
                                      });
                                    }}
                                  />
                                </div>
                              </div>

                              {/* Tipo de Campo e Obrigatoriedade */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                <div className="space-y-1.5">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Tipo de Campo</label>
                                  <select
                                    value={field.type || 'text'}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setWizardData(prev => {
                                        const dataFields = [...prev.dataFields];
                                        dataFields[index] = { ...dataFields[index], type: val };
                                        return { ...prev, dataFields };
                                      });
                                    }}
                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                  >
                                    <option value="text">Texto Curto</option>
                                    <option value="textarea">Texto Longo</option>
                                    <option value="number">Número</option>
                                    <option value="single_choice">Escolha única (Dropdown)</option>
                                    <option value="multiple_choice">Múltipla escolha (Checkbox)</option>
                                  </select>
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-xs font-bold text-slate-500 uppercase block">Obrigatório?</label>
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setWizardData(prev => {
                                        const dataFields = [...prev.dataFields];
                                        dataFields[index] = { ...dataFields[index], isMandatory: true };
                                        return { ...prev, dataFields };
                                      })}
                                      className={cn(
                                        "flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all",
                                        field.isMandatory ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-500"
                                      )}
                                    >
                                      Sim
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setWizardData(prev => {
                                        const dataFields = [...prev.dataFields];
                                        dataFields[index] = { ...dataFields[index], isMandatory: false };
                                        return { ...prev, dataFields };
                                      })}
                                      className={cn(
                                        "flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all",
                                        !field.isMandatory ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-500"
                                      )}
                                    >
                                      Não
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 5: Produtos/Serviços */}
              {['produtos', 'produtos_novos'].includes(selectedFormType.id) && (wizardData.activation !== null && (wizardData.activation !== 'tiposMontagem' || wizardData.montagemTypes.length > 0 || (wizardData.locations && wizardData.locations.length > 0))) && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">5</span>
                      {selectedFormType.id === 'produtos_novos' ? 'Quais produtos serão disponibilizados?' : 'Quais serviços serão disponibilizados?'}
                    </h3>
                    {(wizardData.products || []).length > 0 && <Check className="text-emerald-500" size={20} />}
                  </div>

                  {!showProductForm ? (
                    <div className="space-y-4">
                      {(wizardData.products || []).map((prod: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center">
                              <LayoutGrid size={20} className="text-slate-400" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{prod.name?.pt || 'Sem nome'}</p>
                              <p className="text-xs text-slate-400 font-medium">Unidade: {prod.saleUnit === 'outro' ? prod.saleUnitPt : prod.saleUnit} | Ativo: {prod.isActive}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all">
                            <button 
                              type="button"
                              onClick={() => {
                                setEditingProductIndex(idx);
                                setTempProduct({ ...prod });
                                setShowProductForm(true);
                              }}
                              className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              Editar
                            </button>
                            <button 
                              type="button"
                              onClick={() => {
                                const newProducts = wizardData.products.filter((_, i) => i !== idx);
                                setWizardData(prev => ({ ...prev, products: newProducts }));
                              }}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}

                      <button 
                        type="button"
                        onClick={() => {
                          setEditingProductIndex(null);
                          setTempProduct({
                            id: Math.random().toString(36).substr(2, 9),
                            name: { pt: '', en: '', es: '' },
                            isActive: 'sim',
                            saleUnit: 'm²',
                            saleUnitPt: 'm²',
                            saleUnitEn: 'sqm',
                            saleUnitEs: 'm²',
                            fillMethod: 'Manual - O expositor preenche a quantidade',
                            minQty: '',
                            maxQty: '',
                            payer: 'Expositor',
                            individualBilling: 'não, enviar para o carrinho',
                            blockCredentialsIfUnpaid: 'não',
                            pricings: [{ date: '', valueBrl: '', valueIntl: '' }],
                            discountSindiprom: '',
                            discountAbrace: '',
                            discountTypeSindiprom: '',
                            discountTypeAbrace: '',
                            autoQtyPerSqmX: '',
                            autoQtyPerSqmY: '',
                            fixedQty: '',
                            roundUpRule: 'always',
                            roundUpThreshold: '0'
                          });
                          setShowProductForm(true);
                        }}
                        className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl font-bold text-slate-500 hover:text-emerald-600 hover:bg-emerald-50/50 transition-all flex items-center justify-center gap-2"
                      >
                        <PlusCircle size={20} /> Adicionar produto
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6 bg-slate-50 p-6 rounded-[24px] border border-slate-100">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-slate-900">Configurar Novo Produto</h4>
                        <button type="button" onClick={() => setShowProductForm(false)} className="text-slate-400 hover:text-slate-600 p-2">
                          <X size={20} />
                        </button>
                      </div>

                      {/* Nomes em PT, EN, ES */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="w-8 h-6 rounded bg-[#00D26A] text-white flex items-center justify-center text-[10px] font-bold">PT</span>
                            <label className="text-xs font-bold text-slate-400 uppercase">Nome (PT)</label>
                          </div>
                          <input 
                            type="text"
                            value={tempProduct.name.pt}
                            onChange={(e) => setTempProduct({ ...tempProduct, name: { ...tempProduct.name, pt: e.target.value } })}
                            className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            placeholder="Ex: Ponto de Energia"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-6 rounded bg-[#003366] text-white flex items-center justify-center text-[10px] font-bold">EN</span>
                              <label className="text-xs font-bold text-slate-400 uppercase">Nome (EN)</label>
                            </div>
                            {tempProduct.name.pt && (
                              <button type="button" onClick={() => handleTranslateTempProduct('en')} className="text-xs font-bold text-emerald-600">Traduzir do Português</button>
                            )}
                          </div>
                          <input 
                            type="text"
                            value={tempProduct.name.en}
                            onChange={(e) => setTempProduct({ ...tempProduct, name: { ...tempProduct.name, en: e.target.value } })}
                            className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            placeholder="English"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-6 rounded bg-[#E30613] text-white flex items-center justify-center text-[10px] font-bold">ES</span>
                              <label className="text-xs font-bold text-slate-400 uppercase">Nome (ES)</label>
                            </div>
                            {tempProduct.name.pt && (
                              <button type="button" onClick={() => handleTranslateTempProduct('es')} className="text-xs font-bold text-emerald-600">Traduzir do Português</button>
                            )}
                          </div>
                          <input 
                            type="text"
                            value={tempProduct.name.es}
                            onChange={(e) => setTempProduct({ ...tempProduct, name: { ...tempProduct.name, es: e.target.value } })}
                            className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            placeholder="Español"
                          />
                        </div>
                      </div>

                      {/* Flag Produto ativo "sim" ou "não" */}
                      <div className="space-y-3 pt-4 border-t border-slate-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Produto ativo</label>
                        <div className="flex gap-4">
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, isActive: 'sim' })}
                            className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempProduct.isActive === 'sim' ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-100 text-slate-400")}
                          >
                            Sim
                          </button>
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, isActive: 'não' })}
                            className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempProduct.isActive === 'não' ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-100 text-slate-400")}
                          >
                            Não
                          </button>
                        </div>
                      </div>

                      {/* Unidade de venda */}
                      <div className="space-y-4 pt-4 border-t border-slate-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Unidade de venda</label>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {[
                            { id: 'm²', label: 'm²', pt: 'm²', en: 'sqm', es: 'm²' },
                            { id: 'und', label: 'und', pt: 'und', en: 'unit', es: 'und' },
                            { id: 'kva(s)', label: 'kva(s)', pt: 'kva(s)', en: 'kva(s)', es: 'kva(s)' },
                            { id: 'ponto(s)', label: 'ponto(s)', pt: 'ponto(s)', en: 'point(s)', es: 'punto(s)' },
                            { id: 'outro', label: 'Outro', pt: '', en: '', es: '' }
                          ].map(unit => (
                            <button
                              key={unit.id}
                              type="button"
                              onClick={() => {
                                setTempProduct({
                                  ...tempProduct,
                                  saleUnit: unit.id,
                                  saleUnitPt: unit.pt,
                                  saleUnitEn: unit.en,
                                  saleUnitEs: unit.es
                                });
                              }}
                              className={cn(
                                "p-3 rounded-xl border font-bold text-xs transition-all text-center",
                                tempProduct.saleUnit === unit.id 
                                  ? "bg-emerald-50 border-emerald-500 text-emerald-700" 
                                  : "bg-white border-slate-100 text-slate-500"
                              )}
                            >
                              {unit.label}
                            </button>
                          ))}
                        </div>

                        {tempProduct.saleUnit === 'outro' && (
                          <div className="grid grid-cols-3 gap-2 mt-2 p-4 bg-white border border-slate-100 rounded-xl">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Unidade PT</label>
                              <input 
                                type="text" 
                                value={tempProduct.saleUnitPt || ''}
                                onChange={(e) => setTempProduct({ ...tempProduct, saleUnitPt: e.target.value })}
                                className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-xs" 
                                placeholder="Ex: litro"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Unidade EN</label>
                              <input 
                                type="text" 
                                value={tempProduct.saleUnitEn || ''}
                                onChange={(e) => setTempProduct({ ...tempProduct, saleUnitEn: e.target.value })}
                                className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-xs" 
                                placeholder="Ex: liter"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Unidade ES</label>
                              <input 
                                type="text" 
                                value={tempProduct.saleUnitEs || ''}
                                onChange={(e) => setTempProduct({ ...tempProduct, saleUnitEs: e.target.value })}
                                className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-xs" 
                                placeholder="Ex: litro"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Método de preenchimento */}
                      <div className="space-y-3 pt-4 border-t border-slate-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block font-bold">Método de preenchimento</label>
                        <select 
                          value={tempProduct.fillMethod}
                          onChange={(e) => setTempProduct({ ...tempProduct, fillMethod: e.target.value })}
                          className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium text-slate-700"
                        >
                          <option value="Manual - O expositor preenche a quantidade">Manual - O expositor preenche a quantidade</option>
                          <option value="Automático por m² - Baseado na metragem do estande">Automático por m² - Baseado na metragem do estande</option>
                          <option value="Automático por solicitação - quantidade fixa determinada aqui na configuração (múltiplos preenchimentos)">Automático por solicitação - quantidade fixa determinada aqui na configuração (múltiplos preenchimentos)</option>
                          <option value="Automático por evento - quantidade fixa determinada aqui na configuração (único preenchimento)">Automático por evento - quantidade fixa determinada aqui na configuração (único preenchimento)</option>
                        </select>

                        {tempProduct.fillMethod === 'Automático por m² - Baseado na metragem do estande' && (
                          <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-4 mt-2">
                            <h5 className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Regra de cálculo automático por m²</h5>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-slate-500 uppercase">A cada (m²)</label>
                                <div className="relative">
                                  <input 
                                    type="number" 
                                    value={tempProduct.autoQtyPerSqmX || ''}
                                    onChange={(e) => setTempProduct({ ...tempProduct, autoQtyPerSqmX: e.target.value })}
                                    className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-bold text-slate-700" 
                                    placeholder="Ex: 25"
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">m²</span>
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-slate-500 uppercase">Preencher (Qtd)</label>
                                <div className="relative">
                                  <input 
                                    type="number" 
                                    value={tempProduct.autoQtyPerSqmY || ''}
                                    onChange={(e) => setTempProduct({ ...tempProduct, autoQtyPerSqmY: e.target.value })}
                                    className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-bold text-slate-700" 
                                    placeholder="Ex: 1"
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 font-sans">unid.</span>
                                </div>
                              </div>
                            </div>

                            {/* Regras de Arredondamento */}
                            <div className="space-y-2.5 pt-3 border-t border-emerald-100/60">
                              <label className="text-[11px] font-bold text-slate-500 uppercase block">Critério de Arredondamento</label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {[
                                  { id: 'always', label: 'Arredondamento para cima', desc: 'Arredonda para cima com qualquer metro a mais (Adiciona +1)' },
                                  { id: 'tolerance', label: 'Tolerância %', desc: 'Arredonda se a sobra exceder X% de um intervalo' },
                                  { id: 'floor', label: 'Arredondamento para baixo', desc: 'Apenas múltiplos exatos (Sempre arredonda para baixo)' }
                                ].map(rule => (
                                  <button
                                    key={rule.id}
                                    type="button"
                                    onClick={() => {
                                      setTempProduct({
                                        ...tempProduct,
                                        roundUpRule: rule.id
                                      });
                                    }}
                                    className={cn(
                                      "p-2.5 rounded-xl border font-bold text-[11px] transition-all text-left flex flex-col justify-between h-20 leading-snug",
                                      (tempProduct.roundUpRule || 'always') === rule.id
                                        ? "bg-emerald-500 border-emerald-500 text-white shadow-sm"
                                        : "bg-white border-slate-200 text-slate-600 hover:border-emerald-300"
                                    )}
                                  >
                                    <span>{rule.label}</span>
                                    <span className={cn("text-[9px] font-normal block mt-1", (tempProduct.roundUpRule || 'always') === rule.id ? "text-emerald-100" : "text-slate-400")}>{rule.desc}</span>
                                  </button>
                                ))}
                              </div>
                            </div>

                            {(tempProduct.roundUpRule === 'tolerance') && (
                              <div className="space-y-1.5 p-3.5 bg-white border border-slate-100 rounded-xl">
                                <label className="text-[11px] font-bold text-slate-500 uppercase">Porcentagem de tolerância (%)</label>
                                <div className="relative">
                                  <input 
                                    type="number" 
                                    value={tempProduct.roundUpThreshold !== undefined ? tempProduct.roundUpThreshold : '0'}
                                    onChange={(e) => setTempProduct({ ...tempProduct, roundUpThreshold: e.target.value })}
                                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-bold text-slate-700 text-xs" 
                                    placeholder="Ex: 10"
                                    min="0"
                                    max="100"
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                                </div>
                                <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                                  Se a sobra de metragem em relação ao intervalo anterior exceder esta porcentagem de <strong>{tempProduct.autoQtyPerSqmX || '25'}m²</strong>, adicionará +1 produto.
                                </p>
                              </div>
                            )}

                            {/* Simulador Interativo */}
                            <div className="bg-emerald-100/40 p-3.5 rounded-xl border border-emerald-200/50 space-y-2">
                              <p className="text-xs font-bold text-emerald-800">Simulador com seus Parâmetros de Arredondamento:</p>
                              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-semibold">
                                <div className="p-2 bg-white rounded-lg border border-emerald-100/30">
                                  <p className="text-slate-400 uppercase font-bold text-[8px]">Estande 50m²</p>
                                  <p className="text-emerald-700 font-bold text-sm mt-0.5">
                                    {calculateQtyForSim(50, tempProduct)} unid.
                                  </p>
                                </div>
                                <div className="p-2 bg-white rounded-lg border border-emerald-100/30">
                                  <p className="text-slate-400 uppercase font-bold text-[8px]">Estande 52m²</p>
                                  <p className="text-emerald-700 font-bold text-sm mt-0.5">
                                    {calculateQtyForSim(52, tempProduct)} unid.
                                  </p>
                                </div>
                                <div className="p-2 bg-white rounded-lg border border-emerald-100/30">
                                  <p className="text-slate-400 uppercase font-bold text-[8px]">Estande 74m²</p>
                                  <p className="text-emerald-700 font-bold text-sm mt-0.5">
                                    {calculateQtyForSim(74, tempProduct)} unid.
                                  </p>
                                </div>
                              </div>
                              <p className="text-[11px] text-emerald-700 font-medium leading-relaxed mt-1">
                                💡 Com a regra configurada atual, um estande de 30m² receberá automaticamente <strong>{calculateQtyForSim(30, tempProduct)}</strong> produto(s).
                              </p>
                            </div>
                          </div>
                        )}

                        {(tempProduct.fillMethod === 'Automático por solicitação - quantidade fixa determinada aqui na configuração (múltiplos preenchimentos)' || 
                          tempProduct.fillMethod === 'Automático por evento - quantidade fixa determinada aqui na configuração (único preenchimento)') && (
                          <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-3 mt-2">
                            <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantidade fixa do preenchimento</h5>
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-bold text-slate-500 uppercase">Quantidade de produtos fixa</label>
                              <input 
                                type="number" 
                                value={tempProduct.fixedQty || ''}
                                onChange={(e) => setTempProduct({ ...tempProduct, fixedQty: e.target.value })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-bold text-slate-700" 
                                placeholder="Ex: 5"
                              />
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                              💡 Ao solicitar este produto, o sistema preencherá automaticamente a quantidade fixa de <strong>{tempProduct.fixedQty || '0'}</strong> unidade(s).
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Quantidades mínimas e máximas */}
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantidade Mínima</label>
                          <input 
                            type="number" 
                            value={tempProduct.minQty || ''}
                            onChange={(e) => setTempProduct({ ...tempProduct, minQty: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                            placeholder="0"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantidade Máxima</label>
                          <input 
                            type="number" 
                            value={tempProduct.maxQty || ''}
                            onChange={(e) => setTempProduct({ ...tempProduct, maxQty: e.target.value })}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                            placeholder="Sem limite"
                          />
                        </div>
                      </div>

                      {/* Sacado */}
                      <div className="space-y-3 pt-4 border-t border-slate-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block font-bold">Sacado (quem pagará a cobrança)</label>
                        <div className="flex gap-4">
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, payer: 'Expositor' })}
                            className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempProduct.payer === 'Expositor' ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-100 text-slate-400")}
                          >
                            Expositor
                          </button>
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, payer: 'Prestador' })}
                            className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempProduct.payer === 'Prestador' ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-100 text-slate-400")}
                          >
                            Prestador
                          </button>
                        </div>
                      </div>

                      {/* Gerar cobrança individual */}
                      <div className="space-y-3 pt-4 border-t border-slate-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block font-bold">Gerar cobrança individual</label>
                        <div className="flex flex-col gap-2">
                          {[
                            'sim, gerar a cobrança ao finalizar o preenchimento',
                            'não, enviar para o carrinho'
                          ].map(option => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setTempProduct({ ...tempProduct, individualBilling: option })}
                              className={cn(
                                "w-full p-3 rounded-xl border font-bold text-xs text-left transition-all",
                                tempProduct.individualBilling === option 
                                  ? "bg-emerald-50 border-emerald-500 text-emerald-700" 
                                  : "bg-white border-slate-100 text-slate-500"
                              )}
                            >
                              {option === 'sim, gerar a cobrança ao finalizar o preenchimento' 
                                ? 'Sim, gerar a cobrança ao finalizar o preenchimento' 
                                : 'Não, enviar para o carrinho'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Bloquear a impressão das credenciais */}
                      <div className="space-y-3 pt-4 border-t border-slate-200">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block font-bold">Bloquear a impressão das credenciais caso esteja em aberto?</label>
                        <div className="flex gap-4">
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, blockCredentialsIfUnpaid: 'sim' })}
                            className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempProduct.blockCredentialsIfUnpaid === 'sim' ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-100 text-slate-400")}
                          >
                            Sim
                          </button>
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, blockCredentialsIfUnpaid: 'não' })}
                            className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempProduct.blockCredentialsIfUnpaid === 'não' ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-100 text-slate-400")}
                          >
                            Não
                          </button>
                        </div>
                      </div>

                      {/* Tabela de Preços */}
                      <div className="space-y-4 pt-4 border-t border-slate-200">
                        <h3 className="text-xs font-bold text-slate-900 uppercase">Tabela de Preços</h3>
                        <div className="space-y-3">
                          {tempProduct.pricings.map((pricing: any, pIdx: number) => (
                            <div key={pIdx} className="p-4 bg-white border border-slate-100 rounded-2xl space-y-3 relative">
                              {pIdx > 0 && (
                                <button 
                                  type="button"
                                  onClick={() => setTempProduct({ ...tempProduct, pricings: tempProduct.pricings.filter((_: any, i: number) => i !== pIdx) })}
                                  className="absolute top-2 right-2 text-red-400 relative float-right"
                                >
                                  <X size={14} />
                                </button>
                              )}
                              <div className="grid grid-cols-3 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Data</label>
                                  <input type="date" value={pricing.date} onChange={(e) => {
                                    const newPricings = [...tempProduct.pricings];
                                    newPricings[pIdx].date = e.target.value;
                                    setTempProduct({ ...tempProduct, pricings: newPricings });
                                  }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Valor R$</label>
                                  <input type="text" value={pricing.valueBrl} onChange={(e) => {
                                    const newPricings = [...tempProduct.pricings];
                                    newPricings[pIdx].valueBrl = e.target.value;
                                    setTempProduct({ ...tempProduct, pricings: newPricings });
                                  }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Intl.$</label>
                                  <input type="text" value={pricing.valueIntl} onChange={(e) => {
                                    const newPricings = [...tempProduct.pricings];
                                    newPricings[pIdx].valueIntl = e.target.value;
                                    setTempProduct({ ...tempProduct, pricings: newPricings });
                                  }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                </div>
                              </div>
                            </div>
                          ))}
                          <button 
                            type="button"
                            onClick={() => setTempProduct({ ...tempProduct, pricings: [...tempProduct.pricings, { date: '', valueBrl: '', valueIntl: '' }] })}
                            className="text-xs font-bold text-emerald-600 flex items-center gap-1"
                          >
                            <Plus size={14} /> Adicionar vigência
                          </button>
                        </div>
                      </div>

                      {/* Desconto para associados */}
                      <div className="pt-6 border-t border-slate-100 space-y-6">
                        <h3 className="text-xs font-bold text-slate-900 uppercase">Descontos para Associados</h3>
                        
                        <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Sindiprom (%)</label>
                            <input 
                              type="text" 
                              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2" 
                              value={tempProduct.discountSindiprom || ''}
                              onChange={(e) => setTempProduct({ ...tempProduct, discountSindiprom: e.target.value })}
                              placeholder="0"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">O desconto será por:</label>
                            <div className="flex gap-2">
                              {['CNPJ', 'Carteirinha individual'].map(type => (
                                <button
                                  key={type}
                                  type="button"
                                  onClick={() => setTempProduct({ ...tempProduct, discountTypeSindiprom: type })}
                                  className={cn(
                                    "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                    tempProduct.discountTypeSindiprom === type
                                      ? "bg-slate-800 text-white border-slate-800"
                                      : "bg-white text-slate-500 border-slate-200"
                                  )}
                                >
                                  {type}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Abrace (%)</label>
                            <input 
                              type="text" 
                              className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2" 
                              value={tempProduct.discountAbrace || ''}
                              onChange={(e) => setTempProduct({ ...tempProduct, discountAbrace: e.target.value })}
                              placeholder="0"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">O desconto será por:</label>
                            <div className="flex gap-2">
                              {['CNPJ', 'Carteirinha individual'].map(type => (
                                <button
                                  key={type}
                                  type="button"
                                  onClick={() => setTempProduct({ ...tempProduct, discountTypeAbrace: type })}
                                  className={cn(
                                    "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                    tempProduct.discountTypeAbrace === type
                                      ? "bg-slate-800 text-white border-slate-800"
                                      : "bg-white text-slate-500 border-slate-200"
                                  )}
                                >
                                  {type}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Botão de gravação */}
                      <div className="flex gap-4 pt-6">
                        <button 
                          type="button"
                          onClick={() => {
                            if (!tempProduct.name.pt) {
                              alert('Por favor, informe o nome em Português.');
                              return;
                            }
                            setWizardData(prev => {
                              const products = [...(prev.products || [])];
                              if (editingProductIndex !== null) {
                                products[editingProductIndex] = tempProduct;
                              } else {
                                products.push(tempProduct);
                              }
                              return { ...prev, products };
                            });
                            setShowProductForm(false);
                            setEditingProductIndex(null);
                          }}
                          className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-colors text-center"
                        >
                          Gravar Produto
                        </button>
                        <button 
                          type="button"
                          onClick={() => {
                            setShowProductForm(false);
                            setEditingProductIndex(null);
                          }}
                          className="flex-1 py-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold rounded-2xl transition-colors text-center"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 6: Credenciais */}
              {selectedFormType.id !== 'dados-uploads' && ((['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && wizardData.serviceTypes.length > 0) || (!['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && (wizardData.activation !== null && (wizardData.activation !== 'tiposMontagem' || wizardData.montagemTypes.length > 0 || (wizardData.locations && wizardData.locations.length > 0))))) && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">{['prestador-servico', 'credenciamento-montadora', 'produtos', 'produtos_novos'].includes(selectedFormType.id) ? '6' : '5'}</span>
                      Quais credenciais fazem parte do preenchimento desse formulário?
                    </h3>
                    {wizardData.credentials.length > 0 && <Check className="text-emerald-500" size={20} />}
                  </div>
                  
                  {['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && (
                    <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 mb-6 space-y-3">
                       <p className="text-sm font-bold text-emerald-800 flex items-center gap-2">
                          <AlertCircle size={16} /> Status das credenciais por serviço:
                       </p>
                       <div className="flex flex-wrap gap-2">
                          {(selectedFormType.id === 'credenciamento-montadora' ? ['Montagem/Desmontagem', 'Manutenção'] : wizardData.serviceTypes).map(service => {
                            const hasCred = wizardData.credentials.some(c => c.serviceType === service);
                            return (
                              <div key={service} className={cn(
                                "px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition-all",
                                hasCred ? "bg-emerald-100 border-emerald-200 text-emerald-700" : "bg-white border-red-100 text-red-500 shadow-sm"
                              )}>
                                <div className={cn("w-1.5 h-1.5 rounded-full", hasCred ? "bg-emerald-500" : "bg-red-400 animate-pulse")} />
                                {service}
                                {hasCred && <Check size={10} />}
                              </div>
                            );
                          })}
                       </div>
                    </div>
                  )}
                  
                  {!showCredentialForm ? (
                    <div className="space-y-4">
                      {wizardData.credentials.map((cred, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center">
                              <Users size={20} className="text-slate-400" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{cred.name.pt}</p>
                              {cred.serviceType && (
                                <p className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-0.5 uppercase tracking-wider">
                                  {cred.serviceType}
                                </p>
                              )}
                              <p className="text-xs text-slate-500 mt-1">
                                {cred.format === 'free' && 'Gratuíta'}
                                {cred.format === 'paid' && 'Paga'}
                                {cred.format === 'per_m2' && `Por m² (${cred.perM2} cr./m²)`}
                                {cred.format === 'proportional_m2' && 'Proporcional por faixa de metragem'}
                                {cred.format === 'fixed_stand' && `Fixa por estande (${cred.perStand} cr.)`}
                                {cred.format === 'fixed_assembly' && `Por tipo montagem (${cred.perStand} cr.)`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => {
                                setEditingCredentialIndex(idx);
                                setTempCredential(cred);
                                setShowCredentialForm(true);
                              }}
                              className="p-2 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors"
                            >
                              <Settings size={18} />
                            </button>
                            <button 
                              onClick={() => setWizardData(prev => ({ ...prev, credentials: prev.credentials.filter((_, i) => i !== idx) }))}
                              className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      ))}

                      <button 
                        type="button"
                        onClick={() => {
                          setEditingCredentialIndex(null);
                          const availableServices = selectedFormType.id === 'credenciamento-montadora' ? ['Montagem/Desmontagem', 'Manutenção'] : wizardData.serviceTypes;
                          const defaultService = availableServices.length === 1 ? availableServices[0] : '';
                          setTempCredential({
                            id: Math.random().toString(36).substr(2, 9),
                            name: { pt: '', en: '', es: '' },
                            format: null,
                            hasMaxLimit: null,
                            maxLimit: '',
                            perM2: '',
                            perStand: '',
                            serviceType: defaultService,
                            maintenanceLimit: '',
                            allowExtra: null,
                            pricings: [{ date: '', valueBrl: '', valueIntl: '' }],
                            discountSindiprom: '',
                            discountAbrace: '',
                            discountTypeSindiprom: '',
                            discountTypeAbrace: '',
                            hasSindiprom: 'NÃO',
                            sindipromValidationType: 'CNPJ'
                          });
                          setShowCredentialForm(true);
                        }}
                        className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[32px] text-slate-500 font-bold hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                      >
                        <PlusCircle size={20} />
                        Adicionar credencial
                      </button>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-8 bg-slate-50 p-8 rounded-[32px] border border-slate-100"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-slate-900">Configurar Nova Credencial</h4>
                        <button onClick={() => setShowCredentialForm(false)} className="text-slate-400 hover:text-slate-600 p-2">
                          <X size={20} />
                        </button>
                      </div>

                      {/* Service Type Selection (only for prestador-servico/credenciamento-montadora) */}
                      {['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && (
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">A qual serviço essa credencial se refere?</h3>
                          <div className="flex flex-wrap gap-2">
                            {(selectedFormType.id === 'credenciamento-montadora' ? ['Montagem/Desmontagem', 'Manutenção'] : wizardData.serviceTypes).map(service => (
                              <button 
                                key={service}
                                type="button"
                                onClick={() => {
                                  setTempCredential(prev => {
                                    const next = { ...prev, serviceType: service };
                                    if (!prev.name.pt) {
                                      next.name = { ...prev.name, pt: service };
                                    }
                                    return next;
                                  });
                                }}
                                className={cn(
                                  "px-4 py-2 rounded-xl border text-xs font-bold transition-all",
                                  tempCredential.serviceType === service
                                    ? "bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-200"
                                    : "bg-white border-slate-200 text-slate-500 hover:border-emerald-300 shadow-sm"
                                )}
                              >
                                {service}
                              </button>
                            ))}
                          </div>
                          {tempCredential.serviceType === 'Manutenção' && (
                            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
                              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Quantas trocas para manutenção pode ser feitas por empresa montadora para cada expositor atendido?</label>
                              <input 
                                type="number"
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-medium text-slate-900" 
                                value={tempCredential.maintenanceLimit}
                                onChange={(e) => setTempCredential({ ...tempCredential, maintenanceLimit: e.target.value })}
                                placeholder="Ex: 5"
                              />
                              <p className="text-[11px] text-amber-700 font-medium">Ao configurar o valor 0 podem ser feitas trocas ilimitadas e o seu controle será manual no CAEX</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Credential Names */}
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="w-8 h-6 rounded bg-[#00D26A] text-white flex items-center justify-center text-[10px] font-bold">PT</span>
                              <label className="text-xs font-bold text-slate-400 uppercase">Português (Obrigatório)</label>
                            </div>
                            <input 
                              type="text"
                              value={tempCredential.name.pt}
                              onChange={(e) => setTempCredential({ ...tempCredential, name: { ...tempCredential.name, pt: e.target.value } })}
                              className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                              placeholder="Ex: Credencial de Expositor"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="w-8 h-6 rounded bg-[#003366] text-white flex items-center justify-center text-[10px] font-bold">EN</span>
                                <label className="text-xs font-bold text-slate-400 uppercase">Inglês</label>
                              </div>
                              {tempCredential.name.pt && (
                                <button onClick={() => handleTranslateTempCredential('en')} className="text-xs font-bold text-emerald-600">Traduzir do Português</button>
                              )}
                            </div>
                            <input 
                              type="text"
                              value={tempCredential.name.en}
                              onChange={(e) => setTempCredential({ ...tempCredential, name: { ...tempCredential.name, en: e.target.value } })}
                              className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                              placeholder="English"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="w-8 h-6 rounded bg-[#E30613] text-white flex items-center justify-center text-[10px] font-bold">ES</span>
                                <label className="text-xs font-bold text-slate-400 uppercase">Espanhol</label>
                              </div>
                              {tempCredential.name.pt && (
                                <button onClick={() => handleTranslateTempCredential('es')} className="text-xs font-bold text-emerald-600">Traduzir do Português</button>
                              )}
                            </div>
                            <input 
                              type="text"
                              value={tempCredential.name.es}
                              onChange={(e) => setTempCredential({ ...tempCredential, name: { ...tempCredential.name, es: e.target.value } })}
                              className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                              placeholder="Español"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Format Selection */}
                      <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Qual será o formato de liberação das credenciais?</h3>
                        <div className="space-y-3">
                          {[
                            { id: 'free', title: 'Credenciais gratuítas', desc: 'Não haverá limite de credenciais para esse tipo de credencial.' },
                            { id: 'paid', title: 'Credenciais pagas', desc: 'Todas as credenciais serão pagas após o preenchimento.' },
                            { id: 'per_m2', title: 'Credenciais por m²', desc: 'As quantidades de credenciais serão liberadas de acordo a metragem do contrato.' },
                            { id: 'proportional_m2', title: 'Quantidade de credenciais proporcionais por faixa de metragem', desc: 'As credenciais serão liberadas de acordo com faixas de metragem configuradas.' },
                            { id: 'fixed_stand', title: 'Quantidade fixa por estande', desc: 'As quantidades de credenciais serão fixas por contrato, todos terão a mesma quantidade de credenciais.' },
                            { id: 'fixed_assembly', title: 'Quantidade fixa por tipo de montagem', desc: 'As quantidades de credenciais serão fixas na definição do tipo de montagem selecionado.' },
                          ].map(format => (
                            <button 
                              key={format.id}
                              onClick={() => setTempCredential({ ...tempCredential, format: format.id, hasMaxLimit: null, allowExtra: null })}
                              className={cn(
                                "w-full p-4 rounded-[20px] border text-left transition-all space-y-1",
                                tempCredential.format === format.id ? "bg-emerald-50 border-emerald-500" : "bg-white border-slate-100"
                              )}
                            >
                              <h4 className={cn("font-bold text-sm", tempCredential.format === format.id ? "text-emerald-700" : "text-slate-900")}>{format.title}</h4>
                              <p className="text-[10px] text-slate-500 leading-relaxed">{format.desc}</p>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Dynamic Fields */}
                      {tempCredential.format && tempCredential.format !== 'free' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                          {tempCredential.format === 'per_m2' && (
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-700">Quantas credenciais por m²?</label>
                              <input 
                                type="number"
                                value={tempCredential.perM2}
                                onChange={(e) => setTempCredential({ ...tempCredential, perM2: e.target.value })}
                                className="w-full p-4 bg-white border border-slate-100 rounded-2xl"
                                placeholder="Ex: 1"
                              />
                            </div>
                          )}

                          {tempCredential.format === 'proportional_m2' && (
                            <div className="space-y-4">
                              <label className="text-xs font-bold text-slate-700">Faixas de Metragem</label>
                              {(tempCredential.areaRanges || []).map((range: any, index: number) => (
                                <div key={index} className="flex items-center gap-2">
                                  <input type="number" placeholder="Min m²" value={range.min} onChange={(e) => {
                                     const newRanges = [...(tempCredential.areaRanges || [])];
                                     newRanges[index].min = e.target.value;
                                     setTempCredential({...tempCredential, areaRanges: newRanges});
                                  }} className="w-full p-4 bg-white border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20" />
                                  <span className="font-bold text-slate-400">até</span>
                                  <input type="number" placeholder="Max m²" value={range.max} onChange={(e) => {
                                     const newRanges = [...(tempCredential.areaRanges || [])];
                                     newRanges[index].max = e.target.value;
                                     setTempCredential({...tempCredential, areaRanges: newRanges});
                                  }} className="w-full p-4 bg-white border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20" />
                                  <span className="font-bold text-slate-400">=</span>
                                  <input type="number" placeholder="Qtd" value={range.qty} onChange={(e) => {
                                     const newRanges = [...(tempCredential.areaRanges || [])];
                                     newRanges[index].qty = e.target.value;
                                     setTempCredential({...tempCredential, areaRanges: newRanges});
                                  }} className="w-full p-4 bg-white border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20" />
                                  <button onClick={() => {
                                     const newRanges = [...(tempCredential.areaRanges || [])];
                                     newRanges.splice(index, 1);
                                     setTempCredential({...tempCredential, areaRanges: newRanges});
                                  }} className="text-red-500 font-bold px-3 py-4 hover:bg-red-50 rounded-xl transition-colors"><Trash2 size={20} /></button>
                                </div>
                              ))}
                              <button onClick={() => {
                                 const newRanges = [...(tempCredential.areaRanges || []), {min: '', max: '', qty: ''}];
                                 setTempCredential({...tempCredential, areaRanges: newRanges});
                              }} className="text-emerald-600 font-bold text-sm hover:underline">+ Adicionar Faixa</button>
                            </div>
                          )}

                          {(tempCredential.format === 'fixed_stand' || tempCredential.format === 'fixed_assembly') && (
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-700">Quantas credenciais por estande?</label>
                              <input 
                                type="number"
                                value={tempCredential.perStand}
                                onChange={(e) => setTempCredential({ ...tempCredential, perStand: e.target.value })}
                                className="w-full p-4 bg-white border border-slate-100 rounded-2xl"
                                placeholder="Ex: 5"
                              />
                            </div>
                          )}

                          {(tempCredential.format === 'paid' || tempCredential.format === 'per_m2') && (
                            <div className="space-y-4">
                              <h3 className="text-xs font-bold text-slate-900 uppercase">Haverá um limite máximo de credenciais solicitadas?</h3>
                              <div className="flex gap-4">
                                <button onClick={() => setTempCredential({...tempCredential, hasMaxLimit: true})} className={cn("flex-1 p-3 rounded-xl border font-bold text-sm", tempCredential.hasMaxLimit === true ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-100 text-slate-400")}>Sim</button>
                                <button onClick={() => setTempCredential({...tempCredential, hasMaxLimit: false})} className={cn("flex-1 p-3 rounded-xl border font-bold text-sm", tempCredential.hasMaxLimit === false ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-100 text-slate-400")}>Não</button>
                              </div>
                              {tempCredential.hasMaxLimit && (
                                <input 
                                  type="number"
                                  value={tempCredential.maxLimit}
                                  onChange={(e) => setTempCredential({ ...tempCredential, maxLimit: e.target.value })}
                                  className="w-full p-4 bg-white border border-slate-100 rounded-2xl"
                                  placeholder="Qual o limite por expositor?"
                                />
                              )}
                            </div>
                          )}

                          {tempCredential.format !== 'paid' && (
                            <div className="space-y-4">
                              <h3 className="text-xs font-bold text-slate-900 uppercase">Permitir continuar solicitando após atingir o limite?</h3>
                              <div className="grid grid-cols-3 gap-2">
                                {[
                                  { id: 'yes', label: 'Sim' },
                                  { id: 'auth', label: 'Somente com autorização' },
                                  { id: 'no', label: 'Não' }
                                ].map(opt => (
                                  <button 
                                    key={opt.id}
                                    onClick={() => setTempCredential({...tempCredential, allowExtra: opt.id})}
                                    className={cn("p-3 rounded-xl border font-bold text-xs", tempCredential.allowExtra === opt.id ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-100 text-slate-400")}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {(tempCredential.format === 'paid' || tempCredential.allowExtra === 'yes') && (
                            <div className="space-y-4">
                              <h3 className="text-xs font-bold text-slate-900 uppercase">Tabela de Preços</h3>
                              <div className="space-y-3">
                                {tempCredential.pricings.map((pricing: any, pIdx: number) => (
                                  <div key={pIdx} className="p-4 bg-white border border-slate-100 rounded-2xl space-y-3 relative">
                                    {pIdx > 0 && (
                                      <button 
                                        onClick={() => setTempCredential({ ...tempCredential, pricings: tempCredential.pricings.filter((_: any, i: number) => i !== pIdx) })}
                                        className="absolute top-2 right-2 text-red-400"
                                      >
                                        <X size={14} />
                                      </button>
                                    )}
                                    <div className="grid grid-cols-3 gap-2">
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Data</label>
                                        <input type="date" value={pricing.date} onChange={(e) => {
                                          const newPricings = [...tempCredential.pricings];
                                          newPricings[pIdx].date = e.target.value;
                                          setTempCredential({ ...tempCredential, pricings: newPricings });
                                        }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Valor R$</label>
                                        <input type="text" value={pricing.valueBrl} onChange={(e) => {
                                          const newPricings = [...tempCredential.pricings];
                                          newPricings[pIdx].valueBrl = e.target.value;
                                          setTempCredential({ ...tempCredential, pricings: newPricings });
                                        }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Intl.$</label>
                                        <input type="text" value={pricing.valueIntl} onChange={(e) => {
                                          const newPricings = [...tempCredential.pricings];
                                          newPricings[pIdx].valueIntl = e.target.value;
                                          setTempCredential({ ...tempCredential, pricings: newPricings });
                                        }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                <button 
                                  onClick={() => setTempCredential({ ...tempCredential, pricings: [...tempCredential.pricings, { date: '', valueBrl: '', valueIntl: '' }] })}
                                  className="text-xs font-bold text-emerald-600 flex items-center gap-1"
                                >
                                  <Plus size={14} /> Adicionar vigência
                                </button>
                              </div>
                              
                              <div className="pt-6 border-t border-slate-100 space-y-6">
                                <h3 className="text-xs font-bold text-slate-900 uppercase">Descontos para Associados</h3>
                                
                                <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                                  <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700 uppercase">Sindiprom?</label>
                                    <div className="flex gap-3">
                                      {[
                                        { id: 'SIM', label: 'Sim' },
                                        { id: 'NÃO', label: 'Não' }
                                      ].map(opt => (
                                        <button
                                          key={opt.id}
                                          type="button"
                                          onClick={() => {
                                            setTempCredential({
                                              ...tempCredential,
                                              hasSindiprom: opt.id,
                                              discountSindiprom: opt.id === 'NÃO' ? '' : tempCredential.discountSindiprom,
                                              sindipromValidationType: opt.id === 'NÃO' ? '' : (tempCredential.sindipromValidationType || 'CNPJ')
                                            });
                                          }}
                                          className={cn(
                                            "flex-1 py-2 rounded-lg border font-bold text-xs transition-all",
                                            (tempCredential.hasSindiprom === opt.id || (!tempCredential.hasSindiprom && opt.id === 'NÃO' && !tempCredential.discountSindiprom) || (!tempCredential.hasSindiprom && opt.id === 'SIM' && tempCredential.discountSindiprom))
                                              ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                                              : "bg-white border-slate-200 text-slate-500 hover:text-slate-700"
                                          )}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {(tempCredential.hasSindiprom === 'SIM' || (!tempCredential.hasSindiprom && tempCredential.discountSindiprom)) && (
                                    <div className="space-y-4 pt-3 border-t border-slate-200 animate-in fade-in duration-300">
                                      <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase">Sindiprom (%)</label>
                                        <input 
                                          type="number" 
                                          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                          value={tempCredential.discountSindiprom || ''}
                                          onChange={(e) => setTempCredential({ ...tempCredential, discountSindiprom: e.target.value })}
                                          placeholder="0"
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase">Habilitado por:</label>
                                        <div className="flex gap-2">
                                          {[
                                            { id: 'CNPJ', label: 'CNPJ' },
                                            { id: 'Carteirinha individual', label: 'Carteirinha individual' }
                                          ].map(opt => (
                                            <button
                                              key={opt.id}
                                              type="button"
                                              onClick={() => setTempCredential({ ...tempCredential, sindipromValidationType: opt.id })}
                                              className={cn(
                                                "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                                (tempCredential.sindipromValidationType === opt.id || (!tempCredential.sindipromValidationType && opt.id === 'CNPJ'))
                                                  ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                                                  : "bg-white text-slate-500 border-slate-200"
                                              )}
                                            >
                                              {opt.label}
                                            </button>
                                          ))}
                                        </div>
                                        <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                                          {tempCredential.sindipromValidationType === 'Carteirinha individual' 
                                            ? "Quando o prestador incluir as credenciais, cada credencial deve obrigatoriamente ter o upload da carteirinha."
                                            : "O desconto será aplicado mediante aos CNPJs cadastrados na base da euVou com Sindiprom adimplente."}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">ABRACE (%)</label>
                                    <input 
                                      type="number" 
                                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
                                      value={tempCredential.discountAbrace || ''}
                                      onChange={(e) => setTempCredential({ ...tempCredential, discountAbrace: e.target.value })}
                                      placeholder="0"
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">O desconto será por:</label>
                                    <div className="flex gap-2">
                                      {['CNPJ', 'Carteirinha individual'].map(type => (
                                        <button
                                          key={type}
                                          type="button"
                                          onClick={() => setTempCredential({ ...tempCredential, discountTypeAbrace: type })}
                                          className={cn(
                                            "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                            tempCredential.discountTypeAbrace === type
                                              ? "bg-slate-800 text-white border-slate-800"
                                              : "bg-white text-slate-500 border-slate-200"
                                          )}
                                        >
                                          {type}
                                        </button>
                                      ))}
                                    </div>
                                    {tempCredential.discountTypeAbrace === 'CNPJ' && (
                                      <p className="text-[10px] text-slate-500 font-medium">O desconto será aplicado mediante aos CNPJs cadastrados na base da euVou com ABRACE adimplente</p>
                                    )}
                                    {tempCredential.discountTypeAbrace === 'Carteirinha individual' && (
                                      <p className="text-[10px] text-slate-500 font-medium">Quando o prestador incluir as credenciais, cada credencial deve obrigatoriamente ter o upload da carteirinha</p>
                                    )}
                                  </div>
                                </div>

                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* E-mail configuration */}
                      <div className="space-y-4 pt-6 border-t border-slate-100">
                        <label className="text-sm font-bold text-slate-900 uppercase tracking-wider">O e-mail fará parte do preenchimento das credenciais?</label>
                        <select 
                            className="w-full p-4 border border-slate-200 rounded-xl bg-slate-50 outline-none text-slate-700 font-medium"
                            value={tempCredential.emailRequired || 'none'}
                            onChange={e => setTempCredential({...tempCredential, emailRequired: e.target.value})}
                        >
                            <option value="none">Não apresenta o campo e-mail</option>
                            <option value="optional">E-mail não obrigatório (opcional)</option>
                            <option value="required">E-mail obrigatório</option>
                        </select>
                      </div>

                      {/* Celular configuration */}
                      <div className="space-y-4 pt-6 border-t border-slate-100">
                        <label className="text-sm font-bold text-slate-900 uppercase tracking-wider">O celular fará parte do preenchimento das credenciais?</label>
                        <select 
                            className="w-full p-4 border border-slate-200 rounded-xl bg-slate-50 outline-none text-slate-700 font-medium"
                            value={tempCredential.phoneRequired || 'none'}
                            onChange={e => setTempCredential({...tempCredential, phoneRequired: e.target.value})}
                        >
                            <option value="none">Não apresenta o campo celular</option>
                            <option value="optional">Celular não obrigatório (opcional)</option>
                            <option value="required">Celular obrigatório</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-3 pt-6 border-t border-slate-100">
                        <button 
                          type="button"
                          onClick={() => setShowCredentialForm(false)}
                          className="flex-1 py-3 bg-white text-slate-400 rounded-xl font-bold border border-slate-100 text-sm"
                        >
                          Cancelar
                        </button>
                        <button 
                          type="button"
                          onClick={() => {
                            if (!tempCredential.name.pt || !tempCredential.format) return;
                            if (['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && !tempCredential.serviceType) {
                              alert('Por favor, selecione a qual serviço essa credencial se refere.');
                              return;
                            }
                            setWizardData(prev => {
                              const newCreds = [...prev.credentials];
                              if (editingCredentialIndex !== null) {
                                newCreds[editingCredentialIndex] = tempCredential;
                              } else {
                                newCreds.push(tempCredential);
                              }
                              return { ...prev, credentials: newCreds };
                            });
                            setShowCredentialForm(false);
                          }}
                          className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/10"
                        >
                          Salvar Credencial
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* Step 7: Taxas (Conditional) */}
              {wizardData.credentials.length > 0 && ['prestador-servico', 'credenciamento-montadora', 'taxas'].includes(selectedFormType.id) && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">{['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) ? '7' : '6'}</span>
                      {selectedFormType.id === 'credenciamento-montadora' 
                        ? 'Haverá geração de cobrança da taxa de limpeza após a inclusão da montadora?' 
                        : 'Haverá cobrança de alguma taxa para esse formulário?'}
                    </h3>
                    {wizardData.hasFee !== null && <Check className="text-emerald-500" size={20} />}
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, hasFee: true}))}
                      className={cn(
                        "flex-1 p-4 rounded-2xl border font-bold transition-all",
                        wizardData.hasFee === true ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-500"
                      )}
                    >
                      {selectedFormType.id === 'credenciamento-montadora' ? 'Sim, gerar taxa' : 'Sim, haverá taxa'}
                    </button>
                    <button 
                      onClick={() => setWizardData(prev => ({...prev, hasFee: false}))}
                      className={cn(
                        "flex-1 p-4 rounded-2xl border font-bold transition-all",
                        wizardData.hasFee === false ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-100 text-slate-500"
                      )}
                    >
                      {selectedFormType.id === 'credenciamento-montadora' ? 'Não, sem taxa' : 'Não, sem taxa'}
                    </button>
                  </div>
                  {wizardData.hasFee === true && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="pt-4"
                    >
                      {!showFeeForm ? (
                        <div className="space-y-4">
                          {wizardData.fees?.map((fee, idx) => (
                            <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center">
                                  <CreditCard className="text-slate-400" size={20} />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900">{fee.name.pt}</h4>
                                  <p className="text-xs text-slate-500 line-clamp-1">R$ {fee.pricings?.[0]?.valueBrl || '0,00'}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => {
                                    setEditingFeeIndex(idx);
                                    setTempFee(fee);
                                    setShowFeeForm(true);
                                  }}
                                  className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
                                >
                                  <Settings size={18} />
                                </button>
                                <button 
                                  onClick={() => setWizardData(prev => ({ ...prev, fees: prev.fees.filter((_, i) => i !== idx) }))}
                                  className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                          ))}

                          <button 
                            type="button"
                            onClick={() => {
                              setEditingFeeIndex(null);
                              setTempFee({
                                name: { pt: '', en: '', es: '' },
                                baseType: '',
                                billTo: '',
                                blockPrint: null,
                                pricings: [{ date: '', valueBrl: '', valueIntl: '' }],
                                discountSindiprom: '',
                                discountAbrace: '',
                                discountTypeSindiprom: '',
                                discountTypeAbrace: ''
                              });
                              setShowFeeForm(true);
                            }}
                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <CreditCard size={20} /> Incluir cobrança
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6 bg-slate-50 p-6 rounded-[24px] border border-slate-100">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-bold text-slate-900">Configurar Nova Taxa</h4>
                            <button onClick={() => setShowFeeForm(false)} className="text-slate-400 hover:text-slate-600 p-2">
                              <X size={20} />
                            </button>
                          </div>
                          
                          {/* Nome da Taxa PT EN ES */}
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="w-8 h-6 rounded bg-[#00D26A] text-white flex items-center justify-center text-[10px] font-bold">PT</span>
                                <label className="text-xs font-bold text-slate-400 uppercase">Português (Obrigatório)</label>
                              </div>
                              <input 
                                type="text"
                                value={tempFee.name.pt}
                                onChange={(e) => setTempFee({ ...tempFee, name: { ...tempFee.name, pt: e.target.value } })}
                                className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="Ex: Taxa de Inscrição"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                  <span className="w-8 h-6 rounded bg-[#003366] text-white flex items-center justify-center text-[10px] font-bold">EN</span>
                                  <label className="text-xs font-bold text-slate-400 uppercase">Inglês</label>
                                </div>
                                {tempFee.name.pt && (
                                  <button onClick={() => handleTranslateTempFee('en')} className="text-xs font-bold text-blue-600">Traduzir do Português</button>
                                )}
                              </div>
                              <input 
                                type="text"
                                value={tempFee.name.en}
                                onChange={(e) => setTempFee({ ...tempFee, name: { ...tempFee.name, en: e.target.value } })}
                                className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="English"
                              />
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                  <span className="w-8 h-6 rounded bg-[#E30613] text-white flex items-center justify-center text-[10px] font-bold">ES</span>
                                  <label className="text-xs font-bold text-slate-400 uppercase">Espanhol</label>
                                </div>
                                {tempFee.name.pt && (
                                  <button onClick={() => handleTranslateTempFee('es')} className="text-xs font-bold text-blue-600">Traduzir do Português</button>
                                )}
                              </div>
                              <input 
                                type="text"
                                value={tempFee.name.es}
                                onChange={(e) => setTempFee({ ...tempFee, name: { ...tempFee.name, es: e.target.value } })}
                                className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20"
                                placeholder="Español"
                              />
                            </div>
                          </div>

                          {/* Base da taxa */}
                          <div className="space-y-4 pt-4 border-t border-slate-200">
                            <h3 className="text-xs font-bold text-slate-900 uppercase">A taxa será gerada por:</h3>
                            <div className="flex gap-4">
                              <button onClick={() => setTempFee({...tempFee, baseType: 'm2'})} className={cn("flex-1 p-4 rounded-xl border font-bold text-sm transition-all", tempFee.baseType === 'm2' ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-white border-slate-100 text-slate-400")}>
                                M² do estande
                              </button>
                              <button onClick={() => setTempFee({...tempFee, baseType: 'fixed'})} className={cn("flex-1 p-4 rounded-xl border font-bold text-sm transition-all", tempFee.baseType === 'fixed' ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-white border-slate-100 text-slate-400")}>
                                Valor fixo por estande
                              </button>
                            </div>
                          </div>

                          {/* Quem paga */}
                          <div className="space-y-4 pt-4 border-t border-slate-200">
                            <h3 className="text-xs font-bold text-slate-900 uppercase">A cobrança deve ser emitida para o Expositor ou para a Montadora?</h3>
                            <div className="flex gap-4">
                              <button onClick={() => setTempFee({...tempFee, billTo: 'expositor'})} className={cn("flex-1 p-4 rounded-xl border font-bold text-sm transition-all", tempFee.billTo === 'expositor' ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-white border-slate-100 text-slate-400")}>
                                Expositor
                              </button>
                              <button onClick={() => setTempFee({...tempFee, billTo: 'montadora'})} className={cn("flex-1 p-4 rounded-xl border font-bold text-sm transition-all", tempFee.billTo === 'montadora' ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-white border-slate-100 text-slate-400")}>
                                Montadora
                              </button>
                            </div>
                          </div>

                          {/* Bloquear credenciais */}
                          <div className="space-y-4 pt-4 border-t border-slate-200">
                            <h3 className="text-xs font-bold text-slate-900 uppercase">Bloquear a impressão das credenciais de montadora caso essa taxa esteja em aberto?</h3>
                            <div className="flex gap-4">
                              <button onClick={() => setTempFee({...tempFee, blockPrint: true})} className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempFee.blockPrint === true ? "bg-blue-50 border-blue-500 text-blue-700" : "bg-white border-slate-100 text-slate-400")}>
                                Sim
                              </button>
                              <button onClick={() => setTempFee({...tempFee, blockPrint: false})} className={cn("flex-1 p-3 rounded-xl border font-bold text-sm transition-all", tempFee.blockPrint === false ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-100 text-slate-400")}>
                                Não
                              </button>
                            </div>
                          </div>

                          {/* Tabela de Preços */}
                          <div className="space-y-4 pt-4 border-t border-slate-200">
                            <h3 className="text-xs font-bold text-slate-900 uppercase">Tabela de Preços</h3>
                            <div className="space-y-3">
                              {tempFee.pricings.map((pricing: any, pIdx: number) => (
                                <div key={pIdx} className="p-4 bg-white border border-slate-100 rounded-2xl space-y-3 relative">
                                  {pIdx > 0 && (
                                    <button 
                                      onClick={() => setTempFee({ ...tempFee, pricings: tempFee.pricings.filter((_: any, i: number) => i !== pIdx) })}
                                      className="absolute top-2 right-2 text-red-400 relative float-right"
                                    >
                                      <X size={14} />
                                    </button>
                                  )}
                                  <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Data</label>
                                      <input type="date" value={pricing.date} onChange={(e) => {
                                        const newPricings = [...tempFee.pricings];
                                        newPricings[pIdx].date = e.target.value;
                                        setTempFee({ ...tempFee, pricings: newPricings });
                                      }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Valor R$</label>
                                      <input type="text" value={pricing.valueBrl} onChange={(e) => {
                                        const newPricings = [...tempFee.pricings];
                                        newPricings[pIdx].valueBrl = e.target.value;
                                        setTempFee({ ...tempFee, pricings: newPricings });
                                      }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Intl.$</label>
                                      <input type="text" value={pricing.valueIntl} onChange={(e) => {
                                        const newPricings = [...tempFee.pricings];
                                        newPricings[pIdx].valueIntl = e.target.value;
                                        setTempFee({ ...tempFee, pricings: newPricings });
                                      }} className="w-full p-2 bg-slate-50 border border-slate-100 rounded-lg text-[10px]" />
                                    </div>
                                  </div>
                                </div>
                              ))}
                              <button 
                                type="button"
                                onClick={() => setTempFee({ ...tempFee, pricings: [...tempFee.pricings, { date: '', valueBrl: '', valueIntl: '' }] })}
                                className="text-xs font-bold text-blue-600 flex items-center gap-1"
                              >
                                <Plus size={14} /> Adicionar vigência
                              </button>
                            </div>
                          </div>
                      
                          <div className="pt-6 border-t border-slate-100 space-y-6">
                            <h3 className="text-xs font-bold text-slate-900 uppercase">Descontos para Associados</h3>
                            
                            <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Sindiprom (%)</label>
                                <input 
                                  type="text" 
                                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
                                  value={tempFee.discountSindiprom || ''}
                                  onChange={(e) => setTempFee({ ...tempFee, discountSindiprom: e.target.value })}
                                  placeholder="0"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">O desconto será por:</label>
                                <div className="flex gap-2">
                                  {['CNPJ', 'Carteirinha individual'].map(type => (
                                    <button
                                      key={type}
                                      type="button"
                                      onClick={() => setTempFee({ ...tempFee, discountTypeSindiprom: type })}
                                      className={cn(
                                        "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                        tempFee.discountTypeSindiprom === type
                                          ? "bg-slate-800 text-white border-slate-800"
                                          : "bg-white text-slate-500 border-slate-200"
                                      )}
                                    >
                                      {type}
                                    </button>
                                  ))}
                                </div>
                                {tempFee.discountTypeSindiprom === 'CNPJ' && (
                                  <p className="text-[10px] text-slate-500 font-medium">O desconto será aplicado mediante aos CNPJs cadastrados na base com Sindiprom adimplente</p>
                                )}
                                {tempFee.discountTypeSindiprom === 'Carteirinha individual' && (
                                  <p className="text-[10px] text-slate-500 font-medium">Será cobrado o upload da carteirinha</p>
                                )}
                              </div>
                            </div>

                            <div className="space-y-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">ABRACE (%)</label>
                                <input 
                                  type="text" 
                                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
                                  value={tempFee.discountAbrace || ''}
                                  onChange={(e) => setTempFee({ ...tempFee, discountAbrace: e.target.value })}
                                  placeholder="0"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">O desconto será por:</label>
                                <div className="flex gap-2">
                                  {['CNPJ', 'Carteirinha individual'].map(type => (
                                    <button
                                      key={type}
                                      type="button"
                                      onClick={() => setTempFee({ ...tempFee, discountTypeAbrace: type })}
                                      className={cn(
                                        "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                        tempFee.discountTypeAbrace === type
                                          ? "bg-slate-800 text-white border-slate-800"
                                          : "bg-white text-slate-500 border-slate-200"
                                      )}
                                    >
                                      {type}
                                    </button>
                                  ))}
                                </div>
                                {tempFee.discountTypeAbrace === 'CNPJ' && (
                                  <p className="text-[10px] text-slate-500 font-medium">O desconto será aplicado mediante aos CNPJs cadastrados na base com ABRACE adimplente</p>
                                )}
                                {tempFee.discountTypeAbrace === 'Carteirinha individual' && (
                                  <p className="text-[10px] text-slate-500 font-medium">Será cobrado o upload da carteirinha</p>
                                )}
                              </div>
                            </div>

                          </div>
                          
                          <button 
                            type="button"
                            onClick={() => {
                              if (!tempFee.name.pt) return;
                              
                              setWizardData(prev => {
                                const fees = prev.fees ? [...prev.fees] : [];
                                if (editingFeeIndex !== null) {
                                  fees[editingFeeIndex] = tempFee;
                                } else {
                                  fees.push(tempFee);
                                }
                                return { ...prev, fees };
                              });
                              setShowFeeForm(false);
                            }}
                            className={cn(
                              "w-full py-4 rounded-xl font-bold transition-all",
                              tempFee.name.pt 
                                ? "bg-blue-600 text-white hover:bg-blue-700"
                                : "bg-slate-100 text-slate-400 cursor-not-allowed"
                            )}
                          >
                            Concluir Configuração da Taxa
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* Final Action */}
              {((wizardData.credentials.length > 0 && !['prestador-servico', 'credenciamento-montadora', 'taxas', 'dados-uploads'].includes(selectedFormType.id)) || 
                (wizardData.hasFee !== null && ['prestador-servico', 'credenciamento-montadora', 'taxas'].includes(selectedFormType.id)) ||
                (selectedFormType.id === 'dados-uploads' && wizardData.hasDataFields !== null)) && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pt-8"
                >
                  {['prestador-servico', 'credenciamento-montadora'].includes(selectedFormType.id) && (selectedFormType.id === 'prestador-servico' ? !wizardData.serviceTypes.every(s => wizardData.credentials.some(c => c.serviceType === s)) : wizardData.credentials.length === 0) ? (
                    <div className="p-6 bg-red-50 rounded-3xl border border-red-100 flex items-center gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-red-100 text-red-500 flex items-center justify-center">
                        <AlertCircle size={20} />
                      </div>
                      <p className="text-sm font-bold text-red-600">
                        {selectedFormType.id === 'prestador-servico' 
                          ? 'Atenção: Você precisa configurar pelo menos uma credencial para cada tipo de prestador selecionado antes de concluir.' 
                          : 'Atenção: Você precisa configurar pelo menos uma credencial antes de concluir.'}
                      </p>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                      const now = new Date();
                      
                      if (editingFormId) {
                        // Update logic
                        const updatedForms = formData.forms.map((f: any) => 
                          f.id === editingFormId 
                            ? { 
                                ...f, 
                                ...wizardData,
                                type: selectedFormType.id,
                                typeName: selectedFormType.title
                              } 
                            : f
                        );

                        const logEntry = {
                          id: Math.random().toString(36).substr(2, 9),
                          tabId: activeTab,
                          tabLabel: 'Formulários / Credenciais',
                          userName: user?.name || 'Sistema',
                          date: now.toLocaleDateString('pt-BR'),
                          time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                          formName: `Editou: ${wizardData.name.pt}`
                        };

                        const updatedData = {
                          ...formData,
                          forms: updatedForms,
                          tracking: [logEntry, ...formData.tracking]
                        };

                        onUpdateEvent(buildEventPayload(updatedData));
                        setFormData(updatedData);
                      } else {
                        // Create logic
                        const formEntry = {
                          id: Math.random().toString(36).substr(2, 9),
                          ...wizardData,
                          type: selectedFormType.id,
                          typeName: selectedFormType.title
                        };

                        const logEntry = {
                          id: Math.random().toString(36).substr(2, 9),
                          tabId: activeTab,
                          tabLabel: 'Formulários / Credenciais',
                          userName: user?.name || 'Sistema',
                          date: now.toLocaleDateString('pt-BR'),
                          time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                          formName: wizardData.name.pt
                        };

                        const updatedData = {
                          ...formData,
                          forms: [...formData.forms, formEntry],
                          tracking: [logEntry, ...formData.tracking]
                        };

                        onUpdateEvent(buildEventPayload(updatedData));
                        setFormData(updatedData);
                      }

                      setSelectedFormType(null);
                      setShowFormSelector(false);
                      setEditingFormId(null);
                      setShowSuccess(true);
                      // Reset wizard state
                      setWizardData({
                        name: { pt: '', en: '', es: '' },
                        explanationText: { pt: '', en: '', es: '' },
                        deadline: '',
                        isRequired: null,
                        fillFormat: null,
                        activation: null,
                        montagemTypes: [],
                        locations: [],
                        hasFee: null,
                        serviceTypes: [],
                        officialAssembler: { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' },
                        officialAssemblers: [],
                        credentials: [],
                        fees: [],
                        requiresApproval: 'NÃO',
                        products: [],
                        uploadType: 'PDF',
                        maxWeightMb: '5',
                        hasDataFields: null,
                        dataFields: []
                      });
                    }}
                    className="w-full py-5 bg-[#00D26A] text-white rounded-[24px] font-bold text-xl shadow-xl shadow-emerald-500/20 hover:bg-[#00B85C] transition-all active:scale-[0.98]"
                  >
                    Salvar e Continuar
                  </button>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        );
      }

      if (showFormSelector) {
        const options = [
          { id: 'credenciais', title: 'Credenciais', desc: 'Solicite credenciais para sua equipe e...', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'prestador-servico', title: 'Indicação de prestador de serviço', desc: 'Indique o prestador responsável pelo...', icon: UserCog, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'credenciamento-montadora', title: 'Credenciamento de Montadora', desc: 'Credencie a montadora responsável...', icon: Building2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'produtos', title: 'Serviços', desc: 'Contrate serviços adicionais.', icon: LayoutGrid, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'produtos_novos', title: 'Produtos', desc: 'Contrate produtos adicionais.', icon: LayoutGrid, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'taxas', title: 'Taxas', desc: 'Consulte e realize o pagamento de taxa...', icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { id: 'dados-uploads', title: 'Dados e Uploads', desc: 'Crie formulários com perguntas, respost...', icon: ClipboardList, color: 'text-emerald-500', bg: 'bg-emerald-50' },
        ];

        return (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white w-full max-w-xl rounded-[40px] p-8 md:p-10 shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setShowFormSelector(false)}
                className="absolute top-8 right-8 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
              >
                <ChevronDown className="rotate-45" size={24} />
              </button>

              <h2 className="text-2xl font-bold text-slate-900 mb-6">Selecione o que deseja incluir no manual:</h2>

              <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {options.map(opt => (
                  <button 
                    key={opt.id}
                    onClick={() => setSelectedFormType(opt)}
                    className="group p-4 bg-white border border-slate-100 rounded-2xl text-left hover:border-emerald-500 hover:bg-emerald-50/30 transition-all flex items-center gap-4"
                  >
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shrink-0", opt.bg, opt.color)}>
                      <opt.icon size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{opt.title}</h4>
                      <p className="text-sm text-slate-500 mt-0.5 line-clamp-1">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        );
      }

      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-12 rounded-[40px] border border-slate-100 shadow-sm min-h-[450px] flex flex-col items-center justify-center text-center space-y-8">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center">
              <FileJson size={48} className="text-slate-200" />
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-slate-900">Configuração de Formulários</h3>
              <p className="text-slate-500 max-w-lg mx-auto leading-relaxed">
                Agora você precisa configurar os formulários para o preenchimento dos expositores. 
                Selecione nos itens abaixo qual o tipo de formulário quer configurar, que iremos te conduzindo em cada etapa.
              </p>
            </div>
            <button 
              onClick={() => {
                setEditingFormId(null);
                setWizardData({
                  name: { pt: '', en: '', es: '' },
                  explanationText: { pt: '', en: '', es: '' },
                  deadline: '',
                  isRequired: null,
                  fillFormat: null,
                  activation: null,
                  montagemTypes: [],
                  locations: [],
                  hasFee: null,
                  serviceTypes: [],
                  officialAssembler: { cnpj: '', nomeFantasia: '', razaoSocial: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', uf: '', pais: '', celular: '', email: '' },
                  officialAssemblers: [],
                  credentials: [],
                  fees: [],
                  requiresApproval: 'NÃO',
                  products: [],
                  uploadType: 'PDF',
                  maxWeightMb: '5',
                  hasDataFields: null,
                  dataFields: []
                });
                setShowFormSelector(true);
              }}
              className="bg-[#00D26A] hover:bg-[#00B85C] text-white px-10 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
            >
              Configurar o primeiro formulário
            </button>
          </div>
        </div>
      );
    }

    if (activeTab === 'settings-advanced-projetos') {
      return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Layers className="text-emerald-500" /> Projetos de Montagem
              </h3>
              <p className="text-sm text-slate-500 mt-1">Configure os arquivos e extensões de upload que a montadora deverá enviar para aprovação do organizador do evento.</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
              <h4 className="font-bold text-slate-800 text-sm">Adicionar Novo Arquivo Requerido</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Título do Arquivo</label>
                  <input
                    type="text"
                    value={newProjectConfigTitle}
                    onChange={(e) => setNewProjectConfigTitle(e.target.value)}
                    placeholder="Ex: Projeto Elétrico, Planta Baixa..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Formatos Aceitos</label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {['PNG', 'PDF', 'JPEG', 'DWG'].map((type) => {
                      const isSelected = newProjectConfigTypes.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setNewProjectConfigTypes(newProjectConfigTypes.filter((t) => t !== type));
                            } else {
                              setNewProjectConfigTypes([...newProjectConfigTypes, type]);
                            }
                          }}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                            isSelected 
                              ? "bg-slate-900 text-white border-slate-900" 
                              : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                          )}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!newProjectConfigTitle.trim()) {
                      alert('Por favor, informe o título do arquivo.');
                      return;
                    }
                    if (newProjectConfigTypes.length === 0) {
                      alert('Por favor, selecione pelo menos um formato aceito.');
                      return;
                    }
                    const newItem = {
                      id: 'proj-' + Math.random().toString(36).substr(2, 9),
                      title: newProjectConfigTitle.trim(),
                      allowedTypes: newProjectConfigTypes
                    };
                    const updatedData = {
                      ...formData,
                      projetosConfig: [...(formData.projetosConfig || []), newItem]
                    };
                    setFormData(updatedData);
                    onUpdateEvent(buildEventPayload(updatedData));
                    setNewProjectConfigTitle('');
                    setNewProjectConfigTypes(['PDF']);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition-colors shadow-sm"
                >
                  Adicionar Campo de Upload
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm">Configurações de Arquivos Ativas</h4>
              {(!formData.projetosConfig || formData.projetosConfig.length === 0) ? (
                <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-sm text-slate-400">Nenhum campo de upload configurado ainda.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {formData.projetosConfig.map((item: any, idx: number) => (
                    <div key={item.id || idx} className="flex items-center justify-between py-4 group">
                      <div>
                        <h5 className="font-bold text-slate-800 text-sm">{item.title}</h5>
                        <p className="text-xs text-slate-400">Formatos aceitos: {item.allowedTypes.join(', ')}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updatedData = {
                            ...formData,
                            projetosConfig: (formData.projetosConfig || []).filter((p: any) => p.id !== item.id)
                          };
                          setFormData(updatedData);
                          onUpdateEvent(buildEventPayload(updatedData));
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        title="Remover campo"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    const currentTab = tabs.find(t => t.id === activeTab) || tabs[0];

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm min-h-[400px] flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
            {currentTab.icon && React.createElement(currentTab.icon, { size: 40, className: "text-slate-300" })}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{currentTab.label}</h3>
            <p className="text-slate-500 max-w-md mx-auto mt-2">
              Esta área está sendo preparada para permitir a configuração completa de {currentTab.label.toLowerCase()} do seu evento.
            </p>
          </div>
          <button 
            onClick={() => setShowSuccess(true)}
            className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-colors"
          >
            Configurar Agora
          </button>
        </div>
      </div>
    );
  };

  const isStepComplete = (step: string) => {
    if (step === 'iniciais') {
      return formData.name && formData.eventDates.start && formData.eventDates.end && formData.location;
    }
    if (step === 'temas') {
      return formData.themes.desktop.pt || formData.themes.mobile.pt;
    }
    if (step === 'textos') {
      return formData.texts.acceptance.pt && formData.texts.cartDeclaration.pt;
    }
    if (step === 'contrato') {
      return formData.contrato.locais.length > 0 || formData.contrato.tiposMontagem.length > 0 || formData.contrato.vendedores.length > 0;
    }
    return false;
  };

  const steps = [
    { id: 'settings-basic-iniciais', label: 'Iniciais', key: 'iniciais' },
    { id: 'settings-basic-temas', label: 'Temas e Imagens', key: 'temas' },
    { id: 'settings-basic-textos', label: 'Textos', key: 'textos' },
    { id: 'settings-basic-contrato', label: 'Itens para contrato', key: 'contrato' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <AnimatePresence>
        {showNextStepModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="bg-white w-full max-w-lg rounded-[48px] p-12 text-center space-y-8 shadow-2xl relative"
            >
              <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Check size={48} strokeWidth={3} />
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-slate-900 leading-tight">Alterações salvas :)</h2>
                <p className="text-slate-500 text-lg">Você está indo muito bem. Continue configurando o seu Manual do Expositor, em breve ele estará pronto!</p>
              </div>

              <button 
                onClick={() => {
                  setShowNextStepModal(false);
                  if (nextTabToNavigate) setActiveTab(nextTabToNavigate);
                  setNextTabToNavigate(null);
                }}
                className="w-full py-5 bg-[#00D26A] text-white rounded-3xl font-bold text-lg shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-transform active:scale-[0.98]"
              >
                Entendido, vamos continuar!
              </button>
            </motion.div>
          </motion.div>
        )}

        {showRedirectModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="bg-white w-full max-w-lg rounded-[48px] p-12 text-center space-y-8 shadow-2xl"
            >
              <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Info size={48} strokeWidth={3} />
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-bold text-slate-900 leading-tight">Alterações salvas</h2>
                <p className="text-slate-500 text-lg">Você será direcionado para a tela de Acompanhamento.</p>
              </div>

              <button 
                onClick={() => {
                  setShowRedirectModal(false);
                  setActiveTab('settings-tracking');
                }}
                className="w-full py-5 bg-slate-900 text-white rounded-3xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl"
              >
                Ir para Acompanhamento
              </button>
            </motion.div>
          </motion.div>
        )}

        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setShowSuccess(false);
            }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#00D26A] w-full max-w-md rounded-[40px] p-12 flex flex-col items-center justify-center text-center space-y-8 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-white text-4xl font-bold tracking-tight">Finalizado</h2>
              <p className="text-white/80 font-medium mt-[-20px]">Atualização gravada em Acompanhamento</p>
              <div className="w-32 h-32 rounded-full border-8 border-white flex items-center justify-center">
                <Check size={64} className="text-white stroke-[4px]" />
              </div>
            </motion.div>
          </motion.div>
        )}

        {duplicatingForm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[40px] p-10 shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setDuplicatingForm(null)}
                className="absolute top-8 right-8 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
              >
                <X size={24} />
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Copy size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Duplicar Formulário</h3>
                  <p className="text-sm text-slate-500">Crie uma cópia exata deste formulário.</p>
                </div>
              </div>

              <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                Tem certeza de que deseja duplicar o formulário <strong className="text-slate-900">"{duplicatingForm.name.pt}"</strong>? Esta ação criará um novo formulário com as mesmas configurações, prazos e taxas.
              </p>

              <div className="space-y-4 mb-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Novo Formulário *</label>
                  <input 
                    type="text"
                    value={duplicatedFormName}
                    onChange={(e) => setDuplicatedFormName(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium transition-all text-slate-950"
                    placeholder="Nome do formulário duplicado"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setDuplicatingForm(null)}
                  className="flex-1 py-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl font-bold uppercase tracking-wider text-xs transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => {
                    if (!duplicatedFormName.trim()) return;
                    
                    const duplicatedForm = {
                      ...duplicatingForm,
                      id: Math.random().toString(36).substr(2, 9),
                      name: {
                        ...duplicatingForm.name,
                        pt: duplicatedFormName.trim(),
                        en: duplicatingForm.name?.en ? `${duplicatingForm.name.en} (Copy)` : '',
                        es: duplicatingForm.name?.es ? `${duplicatingForm.name.es} (Copia)` : '',
                      }
                    };

                    const now = new Date();
                    const logEntry = {
                      id: Math.random().toString(36).substr(2, 9),
                      tabId: activeTab,
                      tabLabel: 'Formulários / Credenciais',
                      userName: user?.name || 'Sistema',
                      date: now.toLocaleDateString('pt-BR'),
                      time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                      formName: duplicatedFormName.trim()
                    };

                    const updatedData = {
                      ...formData,
                      forms: [...formData.forms, duplicatedForm],
                      tracking: [logEntry, ...formData.tracking]
                    };

                    onUpdateEvent(buildEventPayload(updatedData));
                    setFormData(updatedData);
                    setDuplicatingForm(null);
                    setShowSuccess(true);
                  }}
                  disabled={!duplicatedFormName.trim()}
                  className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold uppercase tracking-wider text-xs transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  Duplicar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">
            {activeTab === 'settings-tracking' ? 'Acompanhamento' : activeTab.startsWith('settings-basic') ? 'Configurações Básicas' : 'Configurações Avançadas'}
          </h1>
          <p className="text-slate-500 font-medium">{event.title}</p>
        </div>

        {activeTab.startsWith('settings-basic') && (
          <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
            {steps.map((step, index) => {
              const active = activeTab === step.id;
              const complete = isStepComplete(step.key);
              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => setActiveTab(step.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl transition-all",
                      active ? "bg-emerald-50 text-emerald-700 font-bold" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-[10px] border-2",
                      complete ? "bg-emerald-500 border-emerald-500 text-white" : active ? "border-emerald-500 text-emerald-500" : "border-slate-200 text-slate-400"
                    )}>
                      {complete ? <Check size={12} strokeWidth={3} /> : index + 1}
                    </div>
                    <span className="text-xs whitespace-nowrap">{step.label}</span>
                  </button>
                  {index < steps.length - 1 && (
                    <div className="w-4 h-px bg-slate-100" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      <div className="w-full">
        {activeTab === 'settings-tracking' ? renderTrackingSettings() : activeTab.startsWith('settings-basic') ? renderBasicSettings() : renderAdvancedSettings()}
      </div>
    </div>
  );
};
