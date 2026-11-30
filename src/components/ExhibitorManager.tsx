import React, { useState, useEffect } from 'react';
import { 
  Users, Plus, Search, Edit2, Trash2, Mail, Phone, MapPin, 
  Globe, FileText, User, ChevronRight, Save, X, Building2,
  MailWarning, Send, ShieldCheck, DollarSign, Calendar, RefreshCcw,
  CheckCircle2, AlertCircle, FileJson, Settings, ChevronDown, ChevronUp,
  Filter, Download, ArrowLeft
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import * as XLSX from 'xlsx';
import ExhibitorPortal from './ExhibitorPortal';

interface Exhibitor {
  id: string;
  name: string; // Fantasy name
  legalName: string; // Razão Social
  docType: 'CNPJ' | 'CPF';
  docNumber: string;
  cep: string;
  address: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  country: string;
  state: string;
  phone: string;
  website: string;
  email: string;
  notes: string;
  isSimplesNacional: boolean | 'not_applied';
  
  contact: {
    name: string;
    role: string;
    mobile: string;
    email: string;
    passwordLanguage: 'PT' | 'EN' | 'ES';
  };
  
  accessUsers: {
    id: string;
    username: string;
    lastSent?: string;
    deliveredAt?: string;
    readAt?: string;
  }[];
  
  contracts: any[];
}

interface ExhibitorManagerProps {
  event: any;
  onUpdateEvent: (event: any) => void;
}

export const ExhibitorManager: React.FC<ExhibitorManagerProps> = ({ event, onUpdateEvent }) => {
  const [view, setView] = useState<'list' | 'detail' | 'create' | 'portal' | 'import'>('list');
  const [selectedExhibitor, setSelectedExhibitor] = useState<Exhibitor | null>(null);
  
  const [showContractForm, setShowContractForm] = useState(false);
  const [editingContractId, setEditingContractId] = useState<string | null>(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userFormData, setUserFormData] = useState({ username: '' });

  // Import states
  const [importHistory, setImportHistory] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem(`event-import-history-${event?.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [selectedImportLog, setSelectedImportLog] = useState<any | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [contractFilter, setContractFilter] = useState<'all' | 'with' | 'without'>('all');
  const [accessFilter, setAccessFilter] = useState<'all' | 'sent' | 'not_sent'>('all');
  const [assemblyFilter, setAssemblyFilter] = useState('all');

  const [exhibitors, setExhibitors] = useState<Exhibitor[]>(() => {
    const saved = localStorage.getItem(`event-exhibitors-${event.id}`);
    if (saved) return JSON.parse(saved);
    // Initial test exhibitor
    return [{
      id: 'test-1',
      name: 'Expositor Teste Ltda',
      legalName: 'Expositor Teste Razão Social',
      docType: 'CNPJ',
      docNumber: '00.000.000/0001-00',
      cep: '01234-567',
      address: 'Rua de Exemplo',
      number: '123',
      complement: 'Sala 1',
      neighborhood: 'Centro',
      city: 'São Paulo',
      country: 'Brasil',
      state: 'SP',
      phone: '(11) 99999-9999',
      website: 'www.teste.com.br',
      email: 'contato@teste.com.br',
      notes: 'Expositor de teste para demonstração.',
      isSimplesNacional: false,
      contact: {
        name: 'Carlos Oliveira',
        role: 'Gerente Comercial',
        mobile: '(11) 98888-8888',
        email: 'carlos@teste.com.br',
        passwordLanguage: 'PT'
      },
      accessUsers: [{ id: 'u1', username: 'carlos@teste.com.br' }],
      contracts: [{
        id: 'mock-c1',
        name: 'Contrato Principal',
        size: '10',
        forms: (event.forms || []).map((f: any) => ({ ...f, enabled: true }))
      }]
    }];
  });

  const [formData, setFormData] = useState<Partial<Exhibitor>>({
    docType: 'CNPJ',
    isSimplesNacional: 'not_applied',
    contact: {
      passwordLanguage: 'PT',
      name: '',
      role: '',
      mobile: '',
      email: ''
    },
    contracts: [],
    accessUsers: []
  });

  const [contractForm, setContractForm] = useState({
    name: '',
    street: '',
    booth: '',
    size: '',
    contractNumber: '',
    type: '',
    location: '',
    language: 'Português',
    assemblyType: '',
    salesperson: '',
    notes: ''
  });

  const [billingForm, setBillingForm] = useState({
    name: '',
    totalValue: '',
    downPayment: '',
    installments: 'À VISTA',
    firstPaymentDate: '',
    status: 'ABERTO'
  });

  const formatCurrency = (value: string) => {
    const num = value.replace(/\D/g, "");
    if (!num) return "";
    const options = { minimumFractionDigits: 2 };
    const result = new Intl.NumberFormat("pt-BR", options).format(
      parseFloat(num) / 100
    );
    return result;
  };

  const parseCurrency = (value: string) => {
    return parseFloat(value.replace(/\./g, "").replace(",", ".")) || 0;
  };

  const getNextBillingId = () => {
    const lastId = parseInt(localStorage.getItem('sys-billing-id-sequence') || '1000000000');
    const nextId = lastId + 1;
    localStorage.setItem('sys-billing-id-sequence', nextId.toString());
    return nextId.toString();
  };

  useEffect(() => {
    localStorage.setItem(`event-exhibitors-${event.id}`, JSON.stringify(exhibitors));
  }, [exhibitors, event.id]);

  const handleSaveExhibitor = () => {
    if (!formData.name || !formData.legalName || !formData.docNumber || !formData.phone || !formData.email) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const firstUser = selectedExhibitor?.accessUsers?.length ? selectedExhibitor.accessUsers : [
      { id: 'u-' + Math.random().toString(36).substr(2, 5), username: formData.contact?.email || formData.email }
    ];

    const newExhibitor: Exhibitor = {
      ...(formData as Exhibitor),
      id: selectedExhibitor?.id || Math.random().toString(36).substr(2, 9),
      accessUsers: firstUser,
      contracts: selectedExhibitor?.contracts || []
    };

    if (selectedExhibitor) {
      setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? newExhibitor : e));
    } else {
      setExhibitors(prev => [...prev, newExhibitor]);
    }
    
    setSelectedExhibitor(newExhibitor);
    setView('detail');
  };

  const handleSaveUser = () => {
    if (!selectedExhibitor) return;
    if (!userFormData.username) return;

    let updatedUsers = [...(selectedExhibitor.accessUsers || [])];
    if (editingUserId) {
        updatedUsers = updatedUsers.map(u => u.id === editingUserId ? { ...u, username: userFormData.username } : u);
    } else {
        updatedUsers.push({ id: Math.random().toString(36).substr(2, 5), username: userFormData.username });
    }

    const updatedExhibitor = { ...selectedExhibitor, accessUsers: updatedUsers };
    setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
    setSelectedExhibitor(updatedExhibitor);
    setShowUserForm(false);
    setEditingUserId(null);
    setUserFormData({ username: '' });
  };

  const handleTriggerUser = (userId: string) => {
    if (!selectedExhibitor) return;
    
    const updatedUsers = selectedExhibitor.accessUsers.map(u => 
        u.id === userId ? { ...u, lastSent: new Date().toISOString() } : u
    );
    
    const updatedExhibitor = { ...selectedExhibitor, accessUsers: updatedUsers };
    setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
    setSelectedExhibitor(updatedExhibitor);
  };

  const handleDeleteUser = (userId: string) => {
      if (!selectedExhibitor) return;
      if (selectedExhibitor.accessUsers.length <= 1) {
          alert("O expositor deve ter pelo menos um usuário.");
          return;
      }
      const updatedExhibitor = { 
          ...selectedExhibitor, 
          accessUsers: selectedExhibitor.accessUsers.filter(u => u.id !== userId) 
      };
      setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
      setSelectedExhibitor(updatedExhibitor);
  };

  const handleUpdateContractForm = (contractId: string, formId: string, updates: any) => {
    if (!selectedExhibitor) return;
    
    const updatedContracts = selectedExhibitor.contracts.map(contract => {
        if (contract.id !== contractId) return contract;
        
        const updatedForms = (contract.forms || []).map(form => 
            form.id === formId ? { ...form, ...updates } : form
        );
        
        return { ...contract, forms: updatedForms };
    });
    
    const updatedExhibitor = { ...selectedExhibitor, contracts: updatedContracts };
    setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
    setSelectedExhibitor(updatedExhibitor);
  };

  const handleSaveContract = () => {
    if (!selectedExhibitor) return;
    
    const targetContractId = editingContractId || Math.random().toString(36).substr(2, 9);
    
    const newContract = {
      ...contractForm,
      id: targetContractId,
      forms: editingContractId 
        ? selectedExhibitor.contracts.find(c => c.id === editingContractId).forms 
        : (event.forms || []).map((f: any) => ({
            ...f,
            enabled: true,
            customDeadline: f.deadline
          })),
      billing: editingContractId
        ? selectedExhibitor.contracts.find(c => c.id === editingContractId).billing
        : null
    };

    let updatedContracts = [...(selectedExhibitor.contracts || [])];
    if (editingContractId) {
        updatedContracts = updatedContracts.map(c => c.id === editingContractId ? newContract : c);
    } else {
        updatedContracts.push(newContract);
    }

    const updatedExhibitor = { ...selectedExhibitor, contracts: updatedContracts };
    setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
    setSelectedExhibitor(updatedExhibitor);
    setEditingContractId(targetContractId); // Keep it open for editing sub-items
  };

  const handleDeleteContract = (contractId: string) => {
      if (!selectedExhibitor) return;
      if (!confirm("Deseja realmente excluir este contrato?")) return;
      const updatedExhibitor = { 
          ...selectedExhibitor, 
          contracts: selectedExhibitor.contracts.filter(c => c.id !== contractId) 
      };
      setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
      setSelectedExhibitor(updatedExhibitor);
  };

  const handleGenerateBilling = (contractId: string) => {
    if (!selectedExhibitor) return;

    const total = parseCurrency(billingForm.totalValue);
    const entry = parseCurrency(billingForm.downPayment) || 0;
    const numInstallments = billingForm.installments === 'À VISTA' ? 1 : parseInt(billingForm.installments);
    const firstDate = new Date(billingForm.firstPaymentDate);

    const remaining = total - entry;
    const installmentValue = remaining / numInstallments;
    const billingId = getNextBillingId();

    const newInstallments = [];
    if (entry > 0) {
      newInstallments.push({
        id: 'entry-' + Math.random().toString(36).substr(2, 5),
        description: 'Entrada',
        value: entry,
        dueDate: billingForm.firstPaymentDate,
        status: billingForm.status
      });
    }

    for (let i = 0; i < numInstallments; i++) {
        const dueDate = new Date(firstDate);
        dueDate.setMonth(firstDate.getMonth() + i);
        newInstallments.push({
            id: 'inst-' + i + '-' + Math.random().toString(36).substr(2, 5),
            description: `Parcela ${i + 1}/${numInstallments}`,
            value: installmentValue,
            dueDate: dueDate.toISOString().split('T')[0],
            status: billingForm.status
        });
    }

    const newBilling = { 
        billingId,
        billingName: billingForm.name,
        total, 
        entry, 
        installments: newInstallments, 
        summary: billingForm,
        status: billingForm.status,
        eventInfo: {
            id: event.id,
            name: event.name
        },
        exhibitorInfo: {
            id: selectedExhibitor.id,
            name: selectedExhibitor.name,
            legalName: selectedExhibitor.legalName,
            docNumber: selectedExhibitor.docNumber
        }
    };

    const updatedContracts = (selectedExhibitor.contracts || []).map(c => 
        c.id === contractId ? { ...c, billing: newBilling } : c
    );

    const updatedExhibitor = { ...selectedExhibitor, contracts: updatedContracts };
    setExhibitors(prev => prev.map(e => e.id === selectedExhibitor.id ? updatedExhibitor : e));
    setSelectedExhibitor(updatedExhibitor);
  };

  const renderInstallments = (billing: any) => {
      return (
          <div className="mt-4 space-y-2">
              <div className="grid grid-cols-4 text-xs font-bold text-slate-400 uppercase p-2 border-b border-slate-50">
                  <span>Descrição</span>
                  <span>Vencimento</span>
                  <span>Valor</span>
                  <span>Status</span>
              </div>
              {(billing.installments || []).map((inst: any) => (
                  <div key={inst.id} className="grid grid-cols-4 items-center p-3 bg-slate-50 rounded-xl text-sm transition-all hover:bg-slate-100">
                      <span className="font-semibold text-slate-700">{inst.description}</span>
                      <span className="text-slate-500">{new Date(inst.dueDate).toLocaleDateString('pt-BR')}</span>
                      <span className="font-bold text-slate-900">R$ {inst.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      <div>
                          <span className={cn(
                              "text-[10px] font-bold px-2 py-1 rounded-full uppercase",
                              inst.status === 'Pago' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                          )}>
                              {inst.status}
                          </span>
                      </div>
                  </div>
              ))}
          </div>
      );
  };

  const handleExport = () => {
    const exportData: any[] = [];

    const formatDateForExport = (isoString?: string) => {
        if (!isoString) return 'NÃO';
        try {
          const date = new Date(isoString);
          return `SIM - ${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
        } catch (e) {
          return 'SIM';
        }
    };

    filteredExhibitors.forEach(ex => {
        // Find the first user with data or just the first user
        const primaryUser = ex.accessUsers?.find(u => u.lastSent) || ex.accessUsers?.[0];

        const baseExhibitor = {
            'Nome Fantasia': ex.name,
            'Razão Social': ex.legalName,
            'Tipo Doc': ex.docType,
            'Documento': ex.docNumber,
            'CEP': ex.cep,
            'Endereço': ex.address,
            'Número': ex.number,
            'Complemento': ex.complement,
            'Bairro': ex.neighborhood,
            'Cidade': ex.city,
            'UF': ex.state,
            'País': ex.country,
            'Telefone': ex.phone,
            'Site': ex.website,
            'Email': ex.email,
            'Observações': ex.notes,
            'Simples Nacional': ex.isSimplesNacional === true ? 'Sim' : (ex.isSimplesNacional === false ? 'Não' : 'Não Aplicado'),
            'Contato Nome': ex.contact?.name,
            'Contato Cargo': ex.contact?.role,
            'Contato Celular': ex.contact?.mobile,
            'Contato Email': ex.contact?.email,
            'Idioma Senha': ex.contact?.passwordLanguage,
            'ACESSO ENVIADO': formatDateForExport(primaryUser?.lastSent),
            'E-MAIL RECEBIDO': formatDateForExport(primaryUser?.deliveredAt),
            'STATUS DE LEITURA': formatDateForExport(primaryUser?.readAt)
        };

        if (ex.contracts && ex.contracts.length > 0) {
            ex.contracts.forEach(contract => {
                exportData.push({
                    ...baseExhibitor,
                    'Nome Contrato': contract.name,
                    'Rua': contract.street,
                    'Estande': contract.booth,
                    'Metragem': contract.size,
                    'Nº Contrato': contract.contractNumber,
                    'Tipo Contrato': contract.type,
                    'Local': contract.location,
                    'Idioma Contrato': contract.language,
                    'Tipo Montagem': contract.assemblyType,
                    'Vendedor': contract.salesperson,
                    'Notas Contrato': contract.notes
                });
            });
        } else {
            exportData.push({
                ...baseExhibitor,
                'Nome Contrato': '',
                'Rua': '',
                'Estande': '',
                'Metragem': '',
                'Nº Contrato': '',
                'Tipo Contrato': '',
                'Local': '',
                'Idioma Contrato': '',
                'Tipo Montagem': '',
                'Vendedor': '',
                'Notas Contrato': ''
            });
        }
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expositores");
    XLSX.writeFile(workbook, `Expositores_${event.title || 'Evento'}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filteredExhibitors = (exhibitors || []).filter(ex => {
    // Search term
    const matchesSearch = !searchTerm || 
                          ex.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          ex.legalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ex.docNumber?.includes(searchTerm) || 
                          ex.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Contract filter
    const hasContract = ex.contracts && ex.contracts.length > 0;
    const matchesContract = contractFilter === 'all' || 
                            (contractFilter === 'with' && hasContract) || 
                            (contractFilter === 'without' && !hasContract);
    
    // Access filter
    const hasSentAccess = ex.accessUsers?.some(u => u.lastSent);
    const matchesAccess = accessFilter === 'all' || 
                          (accessFilter === 'sent' && hasSentAccess) || 
                          (accessFilter === 'not_sent' && !hasSentAccess);
    
    // Assembly filter
    const matchesAssembly = assemblyFilter === 'all' || 
                             ex.contracts?.some(c => c.assemblyType === assemblyFilter);
    
    return matchesSearch && matchesContract && matchesAccess && matchesAssembly;
  });

  const EXPECTED_HEADERS = [
    'CNPJ', 'NOME FANTASIA', 'RAZÃO SOCIAL', 'ÁREA DE ATUAÇÃO', 'CEP', 'ENDEREÇO', 
    'NUMERO', 'COMPLEMENTO', 'BAIRRO', 'CIDADE', 'ESTADO', 'PAÍS', 'DDI1', 'DDD1', 
    'TELEFONE1', 'DDI2', 'DDD2', 'TELEFONE2', 'SITE', 'EMAIL', 'OBSERVAÇÃO', 
    'CONTATO', 'CARGO', 'DDI CELULAR', 'DDD CELULAR', 'CELULAR', 'EMAIL CONTATO', 
    'SIMPLES NACIONAL', 'CODIGO EXTERNO', 'IDIOMA ENVIO SENHA', 'NOME CONTRATO', 
    'RUA', 'ESTANDE', 'NUMERO', 'METRAGEM', 'TIPO DE CONTRATO', 'LOCAL', 'VENDEDOR', 
    'OBSERVAÇÃO', 'TIPO MONTAGEM', 'IDIOMA', 'PERFIL'
  ];

  const formatDocNumber = (val: any) => {
    const raw = String(val || '').replace(/\D/g, '');
    if (raw.length === 14) {
      return raw.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
    } else if (raw.length === 11) {
      return raw.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
    }
    return String(val || '').trim();
  };

  const normalizeCNPJ = (val: any) => String(val || '').replace(/\D/g, '');

  const downloadTemplate = () => {
    try {
      const ws = XLSX.utils.aoa_to_sheet([EXPECTED_HEADERS]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Modelo_Importacao");
      XLSX.writeFile(wb, "Modelo_Importacao_Expositores.xlsx");
    } catch (e: any) {
      alert("Erro ao gerar o modelo de importação: " + e.message);
    }
  };

  const processExcelData = (data: any[][], fileName: string) => {
    if (!data || data.length < 2) {
      alert("A planilha parece estar vazia ou possuir apenas o cabeçalho.");
      return;
    }

    // Skip first row assuming it's structural headers
    const rows = data.slice(1);

    const logHistoryId = 'log-' + Math.random().toString(36).substr(2, 9);
    const traces: any[] = [];
    let successes = 0;
    let duplicates = 0;
    let errors = 0;

    const updatedExhibitorsList = [...exhibitors];

    // Helper to search exhibitors efficiently inside this operation loop
    const getExhibitorByCNPJ = (cnpjRaw: string) => {
      const norm = String(cnpjRaw || '').replace(/\D/g, '');
      if (!norm) return null;
      return updatedExhibitorsList.find(e => String(e.docNumber || '').replace(/\D/g, '') === norm);
    };

    const fileCNPJsSeen = new Set<string>();

    rows.forEach((row, index) => {
      const rowNum = index + 2; // Rows are 1-based, index 0 in data is row 1 (header), row 2 is rows[0]
      
      if (!row || row.length === 0 || row.every(val => val === null || val === undefined || String(val).trim() === '')) {
        return;
      }

      const rawCNPJ = String(row[0] || '').trim();
      const rawName = String(row[1] || '').trim();
      const rawLegalName = String(row[2] || '').trim();

      if (!rawCNPJ && !rawName) {
        errors++;
        traces.push({
          line: rowNum,
          name: 'Desconhecido',
          docNumber: '',
          status: 'erro',
          message: 'CNPJ e Nome Fantasia ausentes. Linha desconsiderada.'
        });
        return;
      }

      if (!rawName) {
        errors++;
        traces.push({
          line: rowNum,
          name: 'Desconhecido',
          docNumber: rawCNPJ,
          status: 'erro',
          message: 'Nome Fantasia ausente. Linha desconsiderada.'
        });
        return;
      }

      const normalizedCNPJ = String(rawCNPJ).replace(/\D/g, '');
      const formattedCNPJ = formatDocNumber(rawCNPJ);

      // Check duplicates inside the workbook file
      if (normalizedCNPJ && fileCNPJsSeen.has(normalizedCNPJ)) {
        duplicates++;
        traces.push({
          line: rowNum,
          name: rawName,
          docNumber: formattedCNPJ,
          status: 'duplicado',
          message: `O CNPJ ${formattedCNPJ} está listado múltiplas vezes no mesmo arquivo. Desconsiderando ocorrências adicionais para evitar redundância.`
        });
        return;
      }
      if (normalizedCNPJ) {
        fileCNPJsSeen.add(normalizedCNPJ);
      }

      const existingExhibitor = getExhibitorByCNPJ(normalizedCNPJ);

      // Contract fields
      const rawContractName = String(row[30] || '').trim();
      let newContractObj: any = null;

      if (rawContractName) {
        const contractId = 'c-' + Math.random().toString(36).substr(2, 9);
        newContractObj = {
          id: contractId,
          name: rawContractName,
          street: String(row[31] || '').trim(),
          booth: String(row[32] || '').trim(),
          contractNumber: String(row[33] || '').trim(),
          size: String(row[34] || '').trim(),
          type: String(row[35] || '').trim(),
          location: String(row[36] || '').trim(),
          salesperson: String(row[37] || '').trim(),
          notes: String(row[38] || '').trim(),
          assemblyType: String(row[39] || '').trim(),
          language: String(row[40] || 'Português').trim(),
          profile: String(row[41] || '').trim(),
          forms: (event.forms || []).map((f: any) => ({
            ...f,
            enabled: true,
            customDeadline: f.deadline
          })),
          billing: null
        };
      }

      if (existingExhibitor) {
        // Crivo de CNPJ Duplicado!
        if (newContractObj) {
          const hasSameContract = existingExhibitor.contracts?.some(c => 
            String(c.name).toLowerCase() === rawContractName.toLowerCase() ||
            (c.contractNumber && String(c.contractNumber) === String(newContractObj.contractNumber))
          );

          if (hasSameContract) {
            duplicates++;
            traces.push({
              line: rowNum,
              name: rawName,
              docNumber: formattedCNPJ,
              status: 'duplicado',
              message: `Empresa [${existingExhibitor.name}] já possui CNPJ ${formattedCNPJ} e Contrato [${rawContractName}] cadastrados. Desconsiderado.`
            });
          } else {
            existingExhibitor.contracts = [...(existingExhibitor.contracts || []), newContractObj];
            successes++;
            traces.push({
              line: rowNum,
              name: rawName,
              docNumber: formattedCNPJ,
              status: 'atualizado',
              message: `Empresa [${existingExhibitor.name}] com CNPJ ${formattedCNPJ} já existia no banco de dados. Um novo Contrato [${rawContractName}] foi cadastrado e vinculado.`
            });
          }
        } else {
          duplicates++;
          traces.push({
            line: rowNum,
            name: rawName,
            docNumber: formattedCNPJ,
            status: 'duplicado',
            message: `Empresa [${existingExhibitor.name}] com CNPJ ${formattedCNPJ} já cadastrada no banco de dados. Desconsiderada para evitar alteração em cadastros consolidados.`
          });
        }
      } else {
        // Create new exhibitor card
        const email = String(row[19] || '').trim();
        const contactEmail = String(row[26] || '').trim();
        const primaryEmail = contactEmail || email || `contato@${String(rawName).toLowerCase().replace(/[^a-z0-9]/g, '') || 'expositor'}.com.br`;

        const newExId = 'ex-' + Math.random().toString(36).substr(2, 9);
        const formatSimplesNacional = (val: any) => {
          const clean = String(val || '').toUpperCase().trim();
          if (clean === 'SIM' || clean === 'S' || val === true) return true;
          if (clean === 'NÃO' || clean === 'N' || val === false) return false;
          return 'not_applied';
        };

        const newExhibitor: Exhibitor = {
          id: newExId,
          name: rawName,
          legalName: rawLegalName || rawName,
          docType: 'CNPJ',
          docNumber: formattedCNPJ || rawCNPJ,
          cep: String(row[4] || '').trim(),
          address: String(row[5] || '').trim(),
          number: String(row[6] || '').trim(),
          complement: String(row[7] || '').trim(),
          neighborhood: String(row[8] || '').trim(),
          city: String(row[9] || '').trim(),
          state: String(row[10] || '').trim(),
          country: String(row[11] || 'Brasil').trim(),
          phone: [row[12], row[13], row[14]].filter(Boolean).map(v => String(v).trim()).join(' '),
          website: String(row[18] || '').trim(),
          email: email,
          notes: String(row[20] || '').trim(),
          isSimplesNacional: formatSimplesNacional(row[27]),
          contact: {
            name: String(row[21] || '').trim(),
            role: String(row[22] || '').trim(),
            mobile: [row[23], row[24], row[25]].filter(Boolean).map(v => String(v).trim()).join(' '),
            email: contactEmail,
            passwordLanguage: row[29] === 'EN' || row[29] === 'Inglês' ? 'EN' : (row[29] === 'ES' || row[29] === 'Espanhol' ? 'ES' : 'PT')
          },
          accessUsers: [
            { id: 'u-' + Math.random().toString(36).substr(2, 5), username: primaryEmail }
          ],
          contracts: newContractObj ? [newContractObj] : []
        };

        updatedExhibitorsList.push(newExhibitor);
        successes++;
        traces.push({
          line: rowNum,
          name: rawName,
          docNumber: formattedCNPJ,
          status: 'sucesso',
          message: `Cadastro realizado com sucesso! ${newContractObj ? `Contrato [${rawContractName}] criado e vinculado.` : 'Empresa cadastrada sem contratos no momento.'}`
        });
      }
    });

    setExhibitors(updatedExhibitorsList);

    const newHistoryRecord = {
      id: logHistoryId,
      timestamp: new Date().toLocaleString('pt-BR'),
      fileName,
      totalRows: rows.length,
      successes,
      duplicates,
      errors,
      traces
    };

    const updatedHistory = [newHistoryRecord, ...importHistory];
    setImportHistory(updatedHistory);
    localStorage.setItem(`event-import-history-${event.id}`, JSON.stringify(updatedHistory));
    setSelectedImportLog(newHistoryRecord);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
        processExcelData(data, file.name);
      } catch (err: any) {
        alert("Falha ao analisar arquivo Excel: " + err.message);
      }
    };
    reader.readAsBinaryString(file);
    // Reset file input value
    e.target.value = '';
  };

  const clearHistory = () => {
    if (confirm("Você deseja apagar todos os registros do histórico de importações para este evento?")) {
      setImportHistory([]);
      setSelectedImportLog(null);
      localStorage.removeItem(`event-import-history-${event.id}`);
    }
  };

  return (
    <div className={cn("animate-in fade-in duration-500", view === 'portal' ? "w-full min-h-screen -m-8" : "p-8 max-w-7xl mx-auto space-y-8")}>
      {view === 'portal' && (
        <ExhibitorPortal 
            exhibitor={selectedExhibitor}
            event={event} 
            onBack={() => setView('list')} 
        />
      )}
      {view === 'list' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Expositores e Patrocinadores</h1>
              <p className="text-slate-500 mt-1">Gerencie as empresas participantes do evento</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  setSelectedImportLog(null);
                  setView('import');
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-4 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Download className="rotate-180" size={20} /> Importar Planilha
              </button>
              <button 
                onClick={() => {
                  setFormData({
                      docType: 'CNPJ',
                      isSimplesNacional: 'not_applied',
                      contact: { passwordLanguage: 'PT', name: '', role: '', mobile: '', email: '' },
                      contracts: [],
                      accessUsers: []
                  });
                  setView('create');
                }}
                className="bg-[#00D26A] hover:bg-[#00B85C] text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Plus size={20} /> Incluir Novo
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nome, CNPJ ou email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                    />
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "px-6 py-4 border rounded-2xl font-bold transition-all flex items-center gap-2",
                            showFilters ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        )}
                    >
                        <Filter size={20} /> Filtros
                    </button>
                    <button 
                        onClick={handleExport}
                        className="px-6 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        <Download size={20} /> Exportar
                    </button>
                </div>
            </div>

            {showFilters && (
                <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="overflow-hidden"
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-50">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Contrato</label>
                            <select 
                                value={contractFilter}
                                onChange={(e) => setContractFilter(e.target.value as any)}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold text-slate-700"
                            >
                                <option value="all">Todos</option>
                                <option value="with">Somente com contrato</option>
                                <option value="without">Somente sem contrato</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Senhas de Acesso</label>
                            <select 
                                value={accessFilter}
                                onChange={(e) => setAccessFilter(e.target.value as any)}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold text-slate-700"
                            >
                                <option value="all">Todos</option>
                                <option value="sent">Acesso enviado</option>
                                <option value="not_sent">Sem acesso enviado</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Tipo de Montagem</label>
                            <select 
                                value={assemblyFilter}
                                onChange={(e) => setAssemblyFilter(e.target.value)}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold text-slate-700"
                            >
                                <option value="all">Todos</option>
                                {event.contrato?.tiposMontagem?.map((t: any) => {
                                    const tName = t?.name || t?.nome || (typeof t === 'string' ? t : '');
                                    return <option key={tName} value={tName}>{tName}</option>;
                                })}
                            </select>
                        </div>
                    </div>
                </motion.div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExhibitors.map(ex => (
                <div 
                    key={ex.id} 
                    onClick={() => {
                        setSelectedExhibitor(ex);
                        setView('detail');
                    }}
                    className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:border-emerald-300 transition-all cursor-pointer group"
                >
                    <div className="flex items-start justify-between mb-6">
                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                            <Building2 size={32} />
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <span className="text-[10px] font-bold px-2 py-1 bg-emerald-50 text-emerald-600 rounded-md uppercase tracking-wider">Ativo</span>
                            <span className="text-[10px] font-bold text-slate-400">{ex.contracts.length} Contrato(s)</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-bold text-slate-900 line-clamp-1">{ex.name}</h3>
                        <p className="text-sm text-slate-500 text-[11px] uppercase font-bold tracking-tight">{ex.docNumber}</p>
                    </div>
                    <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                        <div className="flex -space-x-2">
                            <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedExhibitor(ex);
                                        setView('portal');
                                    }}
                                className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full text-[10px] font-bold hover:bg-emerald-100 transition-colors"
                            >
                                Acessar Portal
                            </button>
                        </div>
                        <ChevronRight className="text-slate-300 group-hover:translate-x-1 transition-transform" size={20} />
                    </div>
                </div>
            ))}
          </div>
        </div>
      )}

      {(view === 'create' || (view === 'detail' && !selectedExhibitor)) && (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <button onClick={() => setView('list')} className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                    <Trash2 className="rotate-90 origin-center" />
                    <X size={20} />
                </button>
                <h1 className="text-2xl font-bold text-slate-900">Nova Empresa</h1>
            </div>

            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl space-y-8">
                <section className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="text-emerald-500" /> Dados da Empresa
                    </h2>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Nome Fantasia *</label>
                            <input 
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Razão Social *</label>
                            <input 
                                type="text"
                                value={formData.legalName}
                                onChange={e => setFormData({...formData, legalName: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Tipo Documento *</label>
                            <select 
                                value={formData.docType}
                                onChange={e => setFormData({...formData, docType: e.target.value as any})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            >
                                <option value="CNPJ">CNPJ</option>
                                <option value="CPF">CPF</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">CNPJ/ CPF *</label>
                            <input 
                                type="text"
                                value={formData.docNumber}
                                onChange={e => setFormData({...formData, docNumber: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">CEP</label>
                            <div className="flex gap-2">
                                <input 
                                    type="text"
                                    value={formData.cep}
                                    onChange={e => setFormData({...formData, cep: e.target.value})}
                                    className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                                <button className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-colors">
                                    <Search size={20} />
                                </button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">País</label>
                            <input 
                                type="text"
                                value={formData.country}
                                onChange={e => setFormData({...formData, country: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="col-span-2 grid grid-cols-4 gap-4">
                            <div className="col-span-2 space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Endereço</label>
                                <input 
                                    type="text"
                                    value={formData.address}
                                    onChange={e => setFormData({...formData, address: e.target.value})}
                                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Número</label>
                                <input 
                                    type="text"
                                    value={formData.number}
                                    onChange={e => setFormData({...formData, number: e.target.value})}
                                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase ml-1">Complemento</label>
                                <input 
                                    type="text"
                                    value={formData.complement}
                                    onChange={e => setFormData({...formData, complement: e.target.value})}
                                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Bairro</label>
                            <input 
                                type="text"
                                value={formData.neighborhood}
                                onChange={e => setFormData({...formData, neighborhood: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Cidade</label>
                            <input 
                                type="text"
                                value={formData.city}
                                onChange={e => setFormData({...formData, city: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">UF</label>
                            <input 
                                type="text"
                                value={formData.state}
                                onChange={e => setFormData({...formData, state: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Telefone *</label>
                            <input 
                                type="text"
                                value={formData.phone}
                                onChange={e => setFormData({...formData, phone: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Site</label>
                            <input 
                                type="text"
                                value={formData.website}
                                onChange={e => setFormData({...formData, website: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">E-mail *</label>
                            <input 
                                type="email"
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="col-span-2 space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Observação</label>
                            <textarea 
                                value={formData.notes}
                                onChange={e => setFormData({...formData, notes: e.target.value})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[100px]"
                            />
                        </div>
                        <div className="col-span-2 space-y-4 pt-4 border-t border-slate-50">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">IMPOSTOS – OPTANTE POR SIMPLES NACIONAL?</label>
                            <div className="flex gap-4">
                                {['NÃO APLICADO', 'SIM', 'NÃO'].map((option) => (
                                    <button
                                        key={option}
                                        onClick={() => setFormData({...formData, isSimplesNacional: option as any})}
                                        className={cn(
                                            "flex-1 py-4 rounded-2xl font-bold border-2 transition-all",
                                            formData.isSimplesNacional === option 
                                                ? "bg-emerald-500 border-emerald-500 text-white" 
                                                : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                                        )}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <hr className="border-slate-50" />

                <section className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <User className="text-emerald-500" /> Dados do Contato
                    </h2>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Contato</label>
                            <input 
                                type="text"
                                value={formData.contact?.name}
                                onChange={e => setFormData({...formData, contact: {...formData.contact!, name: e.target.value}})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Cargo</label>
                            <input 
                                type="text"
                                value={formData.contact?.role}
                                onChange={e => setFormData({...formData, contact: {...formData.contact!, role: e.target.value}})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Celular</label>
                            <input 
                                type="text"
                                value={formData.contact?.mobile}
                                onChange={e => setFormData({...formData, contact: {...formData.contact!, mobile: e.target.value}})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">E-mail</label>
                            <input 
                                type="email"
                                value={formData.contact?.email}
                                onChange={e => setFormData({...formData, contact: {...formData.contact!, email: e.target.value}})}
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div className="col-span-2 space-y-4 pt-4 border-t border-slate-50">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">Idioma do envio de senha</label>
                            <div className="flex gap-4">
                                {[
                                    { label: 'Português', val: 'PT' },
                                    { label: 'Inglês', val: 'EN' },
                                    { label: 'Espanhol', val: 'ES' }
                                ].map((option) => (
                                    <button
                                        key={option.val}
                                        onClick={() => setFormData({...formData, contact: {...formData.contact!, passwordLanguage: option.val as any}})}
                                        className={cn(
                                            "flex-1 py-4 rounded-2xl font-bold border-2 transition-all",
                                            formData.contact?.passwordLanguage === option.val 
                                                ? "bg-emerald-500 border-emerald-500 text-white" 
                                                : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <div className="flex gap-4 pt-4">
                    <button 
                        onClick={() => setView('list')}
                        className="flex-1 py-5 bg-slate-100 text-slate-600 rounded-[28px] font-bold text-lg hover:bg-slate-200 transition-all"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSaveExhibitor}
                        className="flex-[2] py-5 bg-[#00D26A] text-white rounded-[28px] font-bold text-lg shadow-xl shadow-emerald-500/20 hover:bg-[#00B85C] transition-all"
                    >
                        Gravar Empresa
                    </button>
                </div>
            </div>
        </div>
      )}

      {view === 'detail' && selectedExhibitor && (
        <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-right-8 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => setView('list')} className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-slate-600 transition-colors">
                        <Trash2 className="rotate-90 origin-center" />
                        <X size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{selectedExhibitor.name}</h1>
                        <p className="text-slate-500 text-sm">Gerencie usuários, detalhes e contratos</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => {
                            setFormData(selectedExhibitor);
                            setView('create');
                        }}
                        className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        <Edit2 size={18} /> Editar Empresa
                    </button>
                </div>
            </div>

            {/* BLOCK 1: Usuários de Acesso */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm space-y-6">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="text-indigo-500" size={24} />
                        <h3 className="text-xl font-bold text-slate-900">Usuários de Acesso</h3>
                    </div>
                    <button 
                        onClick={() => {
                            setEditingUserId(null);
                            setUserFormData({ username: '' });
                            setShowUserForm(true);
                        }}
                        className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all flex items-center gap-2 text-sm font-bold"
                    >
                        <Plus size={18} /> Adicionar Usuário
                    </button>
                </div>

                {showUserForm && (
                    <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100 space-y-4 animate-in zoom-in-95 duration-200">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase ml-1">E-mail de Acesso (Login)</label>
                            <input 
                                type="email"
                                value={userFormData.username}
                                onChange={e => setUserFormData({ username: e.target.value })}
                                className="w-full p-4 bg-white border border-slate-100 rounded-2xl outline-none"
                                placeholder="usuario@email.com"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setShowUserForm(false)} className="px-6 py-3 bg-white text-slate-500 rounded-xl font-bold text-sm">Cancelar</button>
                            <button onClick={handleSaveUser} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-md">Salvar Usuário</button>
                        </div>
                    </div>
                )}

                <div className="space-y-3">
                    {(selectedExhibitor.accessUsers || []).map(user => (
                        <div key={user.id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between group transition-all hover:bg-slate-100/50">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-white rounded-xl text-indigo-400">
                                    <Mail size={18} />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-700">{user.username}</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">Status: {user.lastSent ? `Enviado em ${new Date(user.lastSent).toLocaleDateString()}` : 'Aguardando envio'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => {
                                        setEditingUserId(user.id);
                                        setUserFormData({ username: user.username });
                                        setShowUserForm(true);
                                    }}
                                    className="p-2 bg-white border border-slate-200 text-indigo-500 rounded-lg hover:bg-indigo-50"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDeleteUser(user.id)} className="p-2 bg-white border border-slate-200 text-red-500 rounded-lg hover:bg-red-50">
                                    <Trash2 size={16} />
                                </button>
                                <button 
                                    onClick={() => handleTriggerUser(user.id)}
                                    className="px-4 py-2 bg-[#00D26A] text-white rounded-xl font-bold text-xs flex items-center gap-2"
                                >
                                    <Send size={14} /> {user.lastSent ? 'Reenviar' : 'Disparar'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* BLOCK 2: Contratos */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm space-y-8">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <FileText className="text-emerald-500" /> Contratos de Exposição
                    </h2>
                    <button 
                        onClick={() => {
                            setEditingContractId(null);
                            setContractForm({
                                name: '', street: '', booth: '', size: '', contractNumber: '',
                                type: '', location: '', language: 'Português', assemblyType: '',
                                salesperson: '', notes: ''
                            });
                            setShowContractForm(true);
                        }}
                        className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-all flex items-center gap-2 text-sm font-bold"
                    >
                        <Plus size={20} /> Adicionar Contrato
                    </button>
                </div>

                {/* Contract Editor Section (Form + Forms + Billing) */}
                {showContractForm && (
                     <div className="space-y-8 animate-in zoom-in-95 duration-300">
                        <div className="bg-slate-50 p-8 rounded-[40px] space-y-8 border border-slate-100">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-slate-800">{editingContractId ? 'Editando Contrato' : 'Novo Contrato'}</h3>
                                <button onClick={() => { setShowContractForm(false); setEditingContractId(null); }} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                            </div>
                           <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Nome do Contrato</label>
                                   <input type="text" value={contractForm.name} onChange={e => setContractForm({...contractForm, name: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none" />
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Rua</label>
                                   <input type="text" value={contractForm.street} onChange={e => setContractForm({...contractForm, street: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none" />
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Estande</label>
                                   <input type="text" value={contractForm.booth} onChange={e => setContractForm({...contractForm, booth: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none" />
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Metragem</label>
                                   <input type="text" value={contractForm.size} onChange={e => setContractForm({...contractForm, size: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none" />
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Nº Contrato</label>
                                   <input type="text" value={contractForm.contractNumber} onChange={e => setContractForm({...contractForm, contractNumber: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none" />
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Tipo de Contrato</label>
                                   <input type="text" value={contractForm.type} onChange={e => setContractForm({...contractForm, type: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none" />
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Local</label>
                                   <select value={contractForm.location} onChange={e => setContractForm({...contractForm, location: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none">
                                        <option value="">Selecione...</option>
                                        {event.contrato?.locais?.map((l: string) => <option key={l} value={l}>{l}</option>)}
                                   </select>
                               </div>
                               <div className="space-y-1.5">
                                   <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Idioma</label>
                                   <select value={contractForm.language} onChange={e => setContractForm({...contractForm, language: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none">
                                        <option value="Português">Português</option>
                                        <option value="Inglês">Inglês</option>
                                        <option value="Espanhol">Espanhol</option>
                                   </select>
                               </div>
                               <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Vendedor</label>
                                    <select value={contractForm.salesperson} onChange={e => setContractForm({...contractForm, salesperson: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none">
                                        <option value="">Selecione...</option>
                                        {event.contrato?.vendedores?.map((v: any) => {
                                             const vName = v?.name || v?.nome || (typeof v === 'string' ? v : '');
                                             return <option key={vName} value={vName}>{vName}</option>;
                                         })}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Tipo Montagem</label>
                                    <select value={contractForm.assemblyType} onChange={e => setContractForm({...contractForm, assemblyType: e.target.value})} className="w-full p-4 bg-white border border-slate-200 rounded-2xl outline-none">
                                        <option value="">Selecione...</option>
                                        {event.contrato?.tiposMontagem?.map((t: any) => {
                                             const tName = t?.name || t?.nome || (typeof t === 'string' ? t : '');
                                             return <option key={tName} value={tName}>{tName}</option>;
                                         })}
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-4">
                               <button onClick={handleSaveContract} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/10 transition-all hover:bg-emerald-700">
                                   {editingContractId ? 'Salvar Edição do Contrato' : 'Gravar Contrato'}
                               </button>
                            </div>

                            {/* Conditional Tabs: Forms and Billing - ONLY AFTER SAVED/EDITING */}
                            {editingContractId && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500 pt-8 border-t border-slate-200">
                                    {/* Formulários Section */}
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <h5 className="font-bold text-slate-900 flex items-center gap-2 uppercase text-xs tracking-wider">
                                                <FileJson size={14} className="text-emerald-500" /> Formulários Configuráveis para este Contrato
                                            </h5>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {(selectedExhibitor.contracts.find(c => c.id === editingContractId)?.forms || []).map((form: any) => (
                                                <div key={form.id} className="p-4 rounded-2xl bg-white border border-slate-100 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                       <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", form.enabled ? "bg-emerald-50 text-emerald-500" : "bg-slate-50 text-slate-300")}>
                                                           <CheckCircle2 size={16} />
                                                       </div>
                                                       <div><p className="text-xs font-bold text-slate-700">{form.name?.pt || 'N/A'}</p></div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <input 
                                                            type="date" 
                                                            value={form.customDeadline?.split('T')[0] || ''} 
                                                            onChange={e => handleUpdateContractForm(editingContractId, form.id, { customDeadline: e.target.value })}
                                                            className="text-[10px] bg-slate-50 rounded-lg p-2 border-none font-bold text-slate-500" 
                                                        />
                                                        <div 
                                                            onClick={() => handleUpdateContractForm(editingContractId, form.id, { enabled: !form.enabled })}
                                                            className={cn("w-10 h-5 rounded-full relative cursor-pointer transition-colors", form.enabled ? "bg-emerald-500" : "bg-slate-200")}
                                                        >
                                                            <div className={cn("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", form.enabled ? "right-1" : "left-1")} />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Billing Section */}
                                    <div className="space-y-6">
                                        <h5 className="font-bold text-slate-900 flex items-center gap-2 uppercase text-xs tracking-wider">
                                            <DollarSign size={14} className="text-emerald-500" /> Cobranças e Financeiro por Contrato
                                        </h5>
                                        <div className="bg-white p-6 rounded-[32px] border border-slate-100 space-y-6">
                                             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                 <div className="md:col-span-2 space-y-1.5">
                                                     <label className="text-[10px] font-bold text-slate-400 uppercase">Nome da Cobrança</label>
                                                     <input 
                                                         type="text" 
                                                         value={billingForm.name} 
                                                         onChange={e => setBillingForm({...billingForm, name: e.target.value})} 
                                                         className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold" 
                                                         placeholder="Ex: Aquisição de Área - Lote 1"
                                                     />
                                                 </div>
                                                 <div className="space-y-1.5">
                                                     <label className="text-[10px] font-bold text-slate-400 uppercase">Status da Cobrança</label>
                                                     <select 
                                                         value={billingForm.status} 
                                                         onChange={e => setBillingForm({...billingForm, status: e.target.value})} 
                                                         className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold"
                                                     >
                                                         <option value="ABERTO">ABERTO</option>
                                                         <option value="PAGO">PAGO</option>
                                                         <option value="CORTESIA">CORTESIA</option>
                                                         <option value="EMPENHO">EMPENHO</option>
                                                         <option value="CANCELADO">CANCELADO</option>
                                                     </select>
                                                 </div>
                                                 <div className="space-y-1.5">
                                                     <label className="text-[10px] font-bold text-slate-400 uppercase">Valor Total (R$)</label>
                                                     <input 
                                                         type="text" 
                                                         value={billingForm.totalValue} 
                                                         onChange={e => setBillingForm({...billingForm, totalValue: formatCurrency(e.target.value)})} 
                                                         className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold" 
                                                         placeholder="0,00"
                                                     />
                                                 </div>
                                                 <div className="space-y-1.5">
                                                     <label className="text-[10px] font-bold text-slate-400 uppercase">Valor de Entrada (R$)</label>
                                                     <input 
                                                         type="text" 
                                                         value={billingForm.downPayment} 
                                                         onChange={e => setBillingForm({...billingForm, downPayment: formatCurrency(e.target.value)})} 
                                                         className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold" 
                                                         placeholder="0,00"
                                                     />
                                                 </div>
                                                 <div className="space-y-1.5">
                                                     <label className="text-[10px] font-bold text-slate-400 uppercase">Qtd Parcelas</label>
                                                     <select value={billingForm.installments} onChange={e => setBillingForm({...billingForm, installments: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold">
                                                         <option value="À VISTA">À VISTA</option>
                                                         {[...Array(12)].map((_, i) => <option key={`inst-${i+1}`} value={i+1}>{i+1}x</option>)}
                                                     </select>
                                                 </div>
                                                 <div className="space-y-1.5">
                                                     <label className="text-[10px] font-bold text-slate-400 uppercase">Primeira Data</label>
                                                     <input type="date" value={billingForm.firstPaymentDate} onChange={e => setBillingForm({...billingForm, firstPaymentDate: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold" />
                                                 </div>
                                            </div>
                                            <div className="flex justify-center border-b border-slate-50 pb-6">
                                                <button onClick={() => handleGenerateBilling(editingContractId)} className="w-full px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95">
                                                    <RefreshCcw size={18} /> Gerar Financeiro Individual do Contrato
                                                </button>
                                            </div>
                                            {selectedExhibitor.contracts.find(c => c.id === editingContractId)?.billing && (
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between px-2">
                                                        <span className="text-xs font-bold text-slate-400 uppercase">Cobrança Nº: <span className="text-slate-900">{selectedExhibitor.contracts.find(c => c.id === editingContractId).billing.billingId}</span></span>
                                                        <span className="text-xs font-bold text-slate-400 uppercase">Nome: <span className="text-slate-900">{selectedExhibitor.contracts.find(c => c.id === editingContractId).billing.billingName}</span></span>
                                                    </div>
                                                    {renderInstallments(selectedExhibitor.contracts.find(c => c.id === editingContractId).billing)}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                     </div>
                )}

                {/* List of Contracts in Rows */}
                <div className="space-y-4">
                    {(selectedExhibitor.contracts || []).map(contract => (
                        <div key={contract.id} className="p-4 bg-white border border-slate-100 rounded-3xl flex items-center justify-between group hover:border-emerald-200 transition-all">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-emerald-500">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900">{contract.name || 'Sem nome'}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 px-2 py-0.5 rounded">Ref: {contract.contractNumber || '-'}</span>
                                        <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded">Estande: {contract.booth || '-'}</span>
                                        <span className="text-[10px] font-bold text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded">Local: {contract.location || '-'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => {
                                        setEditingContractId(contract.id);
                                        setContractForm(contract);
                                        setShowContractForm(true);
                                    }}
                                    className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                                    title="Editar Contrato"
                                >
                                    <Edit2 size={18} />
                                </button>
                                <button 
                                    onClick={() => handleDeleteContract(contract.id)}
                                    className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
                                    title="Excluir Contrato"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {selectedExhibitor.contracts.length === 0 && (
                        <div className="text-center py-12 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-100">
                            <p className="text-slate-400 font-medium">Nenhum contrato cadastrado.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      {view === 'import' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setView('list')}
                className="p-4 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer flex items-center justify-center shadow-sm"
                title="Voltar para a lista"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 font-sans tracking-tight">Importação de Empresas</h1>
                <p className="text-slate-500 mt-1">Gere cadastros e contratos em massa a partir de planilhas Excel</p>
              </div>
            </div>
            {importHistory.length > 0 && (
              <button 
                onClick={clearHistory}
                className="px-5 py-3 text-red-600 bg-red-50 hover:bg-red-100 rounded-2xl text-sm font-bold transition-all cursor-pointer"
              >
                Apagar Histórico
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left/Main Column: Upload & Instructions */}
            <div className="lg:col-span-2 space-y-8">
              {/* Card 1: Setup Guidance */}
              <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">1. Baixe o Modelo e Preencha</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Para garantir que todos os dados sejam importados corretamente, utilize a planilha modelo. Todos os 42 campos estão sequenciados exatamente na ordem requerida de processamentos. O sistema validará duplicidades de CNPJ e associará os respectivos contratos simultaneamente.
                  </p>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                    <FileText size={20} />
                  </div>
                  <div className="space-y-3 flex-1">
                    <h4 className="font-bold text-sm text-slate-800">Ordem de Campos da Planilha Modelo:</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-mono">
                      CNPJ • NOME FANTASIA • RAZÃO SOCIAL • ÁREA DE ATUAÇÃO • CEP • ENDEREÇO • NUMERO • COMPLEMENTO • BAIRRO • CIDADE • ESTADO • PAÍS • DDI1 • DDD1 • TELEFONE1 • ALTERNATIVOS • SITE • EMAIL • OBSERVAÇÃO • CONTATO • CARGO • CELULARES • EMAIL CONTATO • SIMPLES NACIONAL • COD_EXTERNO • IDIOMA_ENVIO • CONTRATO_NOME • RUA • ESTANDE • NUMERO_CONTRATO • METRAGEM • TIPO • LOCAL • VENDEDOR • OBS_CONTRATO • MONTAGEM • IDIOMA • PERFIL
                    </p>
                    <button 
                      onClick={downloadTemplate}
                      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold text-xs transition-colors cursor-pointer shadow-sm"
                    >
                      <Download size={14} /> Baixar Planilha Modelo (.xlsx)
                    </button>
                  </div>
                </div>
              </div>

              {/* Card 2: Interactive Drag and Drop Upload */}
              <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">2. Upload do Arquivo Preenchido</h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Arraste a planilha preenchida abaixo ou clique para buscar em seu computador. Os dados serão lidos instantaneamente.
                  </p>
                </div>

                <label 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        try {
                          const bstr = evt.target?.result;
                          const wb = XLSX.read(bstr, { type: 'binary' });
                          const wsname = wb.SheetNames[0];
                          const ws = wb.Sheets[wsname];
                          const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
                          processExcelData(data, file.name);
                        } catch (err: any) {
                          alert("Falha ao analisar arquivo Excel: " + err.message);
                        }
                      };
                      reader.readAsBinaryString(file);
                    }
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center border-2 border-dashed rounded-[32px] p-12 transition-all cursor-pointer",
                    isDragging 
                      ? "border-indigo-500 bg-indigo-50/40" 
                      : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50"
                  )}
                >
                  <input 
                    type="file" 
                    accept=".xlsx,.xls" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 shadow-sm">
                    <Download className="rotate-180" size={28} />
                  </div>
                  <span className="font-bold text-slate-800 text-base">Clique ou arraste a planilha aqui</span>
                  <span className="text-xs text-slate-400 mt-1">Suporta somente arquivos Excel (.xlsx, .xls)</span>
                </label>
              </div>

              {/* Card 3: Execution Result Trace Logs */}
              {selectedImportLog && (
                <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg">Registro de Processamento: {selectedImportLog.fileName}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 font-mono">ID: {selectedImportLog.id} • {selectedImportLog.timestamp}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedImportLog(null)}
                      className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-50 rounded-xl"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Operational Metrics Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">Total Planilha</span>
                      <span className="text-2xl font-bold text-slate-700 block mt-1 font-mono">{selectedImportLog.totalRows}</span>
                    </div>
                    <div className="bg-emerald-50/40 p-4 rounded-2xl border border-emerald-100 text-center">
                      <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide block">Realizados</span>
                      <span className="text-2xl font-bold text-emerald-600 block mt-1 font-mono">{selectedImportLog.successes}</span>
                    </div>
                    <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100 text-center">
                      <span className="text-xs font-bold text-amber-600 uppercase tracking-wide block">Duplicados Filt.</span>
                      <span className="text-2xl font-bold text-amber-600 block mt-1 font-mono">{selectedImportLog.duplicates}</span>
                    </div>
                    <div className="bg-red-50/40 p-4 rounded-2xl border border-red-100 text-center">
                      <span className="text-xs font-bold text-red-600 uppercase tracking-wide block">Incompletos</span>
                      <span className="text-2xl font-bold text-red-600 block mt-1 font-mono">{selectedImportLog.errors}</span>
                    </div>
                  </div>

                  {/* Trace Log Detail Feed */}
                  <div className="space-y-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block ml-1">Histórico Detalhado Linha por Linha:</span>
                    <div className="border border-slate-100 rounded-2xl overflow-hidden max-h-[400px] overflow-y-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                            <th className="py-3 px-4 w-16 text-center">Linha</th>
                            <th className="py-3 px-4">Instituição / Empresa</th>
                            <th className="py-3 px-4">CNPJ</th>
                            <th className="py-3 px-4 w-32">Status</th>
                            <th className="py-3 px-4">Detalhamento Técnico</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-sans">
                          {selectedImportLog.traces?.map((trace: any, idx: number) => (
                            <tr key={`tr-${trace.line}-${idx}`} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-4 text-center font-mono text-slate-400 text-xs font-bold">{trace.line}</td>
                              <td className="py-3.5 px-4 font-bold text-slate-800">{trace.name}</td>
                              <td className="py-3.5 px-4 text-xs font-mono text-slate-500">{trace.docNumber || '-'}</td>
                              <td className="py-3.5 px-4">
                                {trace.status === 'sucesso' && (
                                  <span className="inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-600 border border-emerald-100">CRIADO</span>
                                )}
                                {trace.status === 'atualizado' && (
                                  <span className="inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-sky-50 text-sky-600 border border-sky-100">MESCLADO</span>
                                )}
                                {trace.status === 'duplicado' && (
                                  <span className="inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-50 text-amber-600 border border-amber-100">IGNORADO</span>
                                )}
                                {trace.status === 'erro' && (
                                  <span className="inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-rose-50 text-rose-600 border border-rose-100">ERRO</span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-xs text-slate-500 leading-relaxed">{trace.message}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Historical Imports Run Lists */}
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Histórico de Importações</h3>
                  <p className="text-slate-500 text-xs mt-1">Registros consolidados de planilhas subidas para este evento</p>
                </div>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                  {importHistory.map((historyRecord: any) => (
                    <div 
                      key={historyRecord.id} 
                      onClick={() => setSelectedImportLog(historyRecord)}
                      className={cn(
                        "p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-3 group",
                        selectedImportLog?.id === historyRecord.id 
                          ? "border-indigo-400 bg-indigo-50/20" 
                          : "border-slate-100 hover:border-slate-200"
                      )}
                    >
                      <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800 text-sm truncate max-w-[150px] md:max-w-none group-hover:text-indigo-600 transition-colors" title={historyRecord.fileName}>{historyRecord.fileName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{historyRecord.timestamp}</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                          {historyRecord.totalRows} Linhas
                        </span>
                      </div>

                      <div className="flex gap-4 text-[10px] font-bold font-mono">
                        <span className="text-emerald-600">S: {historyRecord.successes}</span>
                        <span className="text-amber-600">D: {historyRecord.duplicates}</span>
                        <span className="text-red-500">E: {historyRecord.errors}</span>
                      </div>
                    </div>
                  ))}

                  {importHistory.length === 0 && (
                    <div className="text-center py-12 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-100">
                      <p className="text-slate-400 text-xs font-semibold">Nenhuma importação encontrada.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
