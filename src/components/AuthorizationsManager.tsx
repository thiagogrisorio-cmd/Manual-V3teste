import React, { useState, useEffect } from 'react';
import { Check, X, ShieldAlert, FileText, Users, Search, CheckCircle2, XCircle, AlertCircle, Eye, Download } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface AuthorizationsManagerProps {
  event: any;
  activeTab: string; // 'authorizations-credentials' or 'authorizations-forms'
}

interface CredentialRequest {
  id: string;
  exhibitorName: string;
  standNumber: string;
  credentialType: string;
  requestedQty: number;
  currentLimit: number;
  justification: string;
  date: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

interface FormSubmissionRequest {
  id: string;
  exhibitorName: string;
  standNumber: string;
  formName: string;
  date: string;
  submittedData: {
    label: string;
    value: string;
    type: 'text' | 'file';
    fileUrl?: string;
  }[];
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export const AuthorizationsManager: React.FC<AuthorizationsManagerProps> = ({ event, activeTab }) => {
  const currentSubTab = activeTab === 'authorizations-forms' ? 'forms' : 'credentials';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmissionRequest | null>(null);

  // Load or seed credentials requests
  const [credentialRequests, setCredentialRequests] = useState<CredentialRequest[]>(() => {
    const key = `event-${event?.id || 1}-cred-requests`;
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);

    // Seed defaults
    const defaults: CredentialRequest[] = [
      {
        id: 'req-1',
        exhibitorName: 'Alpha Tech Solutions',
        standNumber: 'A12',
        credentialType: 'Expositor',
        requestedQty: 5,
        currentLimit: 10,
        justification: 'Nosso estande foi ampliado para 45m² e trouxemos mais palestrantes para demonstrações ao vivo.',
        date: '2026-10-02 14:32',
        status: 'PENDING'
      },
      {
        id: 'req-2',
        exhibitorName: 'Construtora Forte S/A',
        standNumber: 'B08',
        credentialType: 'Prestador de Serviço',
        requestedQty: 3,
        currentLimit: 6,
        justification: 'Necessidade de equipe de limpeza extra noturna durante os dias de montagem intensa.',
        date: '2026-10-03 09:15',
        status: 'PENDING'
      },
      {
        id: 'req-3',
        exhibitorName: 'Global Food Catering',
        standNumber: 'C15',
        credentialType: 'Expositor',
        requestedQty: 2,
        currentLimit: 4,
        justification: 'Acréscimo de atendentes de buffet para o coquetel de abertura do evento.',
        date: '2026-10-01 16:45',
        status: 'APPROVED'
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaults));
    return defaults;
  });

  // Load or seed form submission requests
  const [formSubmissions, setFormSubmissions] = useState<FormSubmissionRequest[]>(() => {
    const key = `event-${event?.id || 1}-form-submissions`;
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);

    // Seed defaults
    const defaults: FormSubmissionRequest[] = [
      {
        id: 'sub-1',
        exhibitorName: 'Pixel Arts Gráfica',
        standNumber: 'D03',
        formName: 'Projeto Visual do Estande (Dados e Uploads)',
        date: '2026-10-02 11:20',
        submittedData: [
          { label: 'Responsável Técnico', value: 'Eng. Renato Silva', type: 'text' },
          { label: 'Altura Máxima do Estande', value: '4.5 metros', type: 'text' },
          { label: 'Planta de Cargas e Elétrica', value: 'planta_eletrica_final.pdf', type: 'file', fileUrl: '#' },
          { label: 'Projeto em Perspectiva 3D', value: 'maquete_3d_pixelarts.jpg', type: 'file', fileUrl: '#' }
        ],
        status: 'PENDING'
      },
      {
        id: 'sub-2',
        exhibitorName: 'Nexus Brasil',
        standNumber: 'E10',
        formName: 'Comprovante de Seguros de Montagem (Dados e Uploads)',
        date: '2026-10-03 15:40',
        submittedData: [
          { label: 'Seguradora Contratada', value: 'Allianz Seguros', type: 'text' },
          { label: 'Número da Apólice', value: 'AP-99882211-04', type: 'text' },
          { label: 'Apólice Digitalizada', value: 'apolice_allianz_nexus.pdf', type: 'file', fileUrl: '#' }
        ],
        status: 'PENDING'
      },
      {
        id: 'sub-3',
        exhibitorName: 'Smart Logistics',
        standNumber: 'F12',
        formName: 'Termos de Segurança e NR-18 (Dados e Uploads)',
        date: '2026-10-01 10:00',
        submittedData: [
          { label: 'Responsável Segurança', value: 'Patricia Albuquerque', type: 'text' },
          { label: 'Termo NR18 Assinado', value: 'nr18_smart_signed.pdf', type: 'file', fileUrl: '#' }
        ],
        status: 'APPROVED'
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaults));
    return defaults;
  });

  // Save on state change
  useEffect(() => {
    const key = `event-${event?.id || 1}-cred-requests`;
    localStorage.setItem(key, JSON.stringify(credentialRequests));
  }, [credentialRequests, event?.id]);

  useEffect(() => {
    const key = `event-${event?.id || 1}-form-submissions`;
    localStorage.setItem(key, JSON.stringify(formSubmissions));
  }, [formSubmissions, event?.id]);

  const handleApproveCred = (id: string) => {
    setCredentialRequests(prev => prev.map(req => req.id === id ? { ...req, status: 'APPROVED' } : req));
  };

  const handleRejectCred = (id: string) => {
    setCredentialRequests(prev => prev.map(req => req.id === id ? { ...req, status: 'REJECTED' } : req));
  };

  const handleApproveForm = (id: string) => {
    setFormSubmissions(prev => prev.map(sub => sub.id === id ? { ...sub, status: 'APPROVED' } : sub));
  };

  const handleRejectForm = (id: string) => {
    setFormSubmissions(prev => prev.map(sub => sub.id === id ? { ...sub, status: 'REJECTED' } : sub));
  };

  // Filter lists based on search
  const filteredCreds = credentialRequests.filter(req => 
    String(req.exhibitorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(req.credentialType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(req.standNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredForms = formSubmissions.filter(sub => 
    String(sub.exhibitorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(sub.formName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(sub.standNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Statistics
  const pendingCredsCount = credentialRequests.filter(r => r.status === 'PENDING').length;
  const pendingFormsCount = formSubmissions.filter(r => r.status === 'PENDING').length;

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-300 max-w-6xl mx-auto">
      {/* Header and description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="text-emerald-500" /> 
            Central de Autorizações
          </h1>
          <p className="text-slate-500 dark:text-zinc-400 text-sm mt-1">
            {currentSubTab === 'credentials' 
              ? 'Aprove ou recuse solicitações de liberação de credenciais além do limite contratado.' 
              : 'Gerencie e audite os formulários ("Dados e Uploads") enviados pelos expositores que requerem aprovação prévia.'}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Buscar por expositor ou item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-900/30 border border-slate-200 dark:border-zinc-800/60 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white transition-all"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center gap-4 transition-all duration-300">
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-500 dark:text-amber-400 rounded-xl flex items-center justify-center">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Aguardando Aprovação</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">
              {currentSubTab === 'credentials' ? pendingCredsCount : pendingFormsCount}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center gap-4 transition-all duration-300">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 dark:text-emerald-400 rounded-xl flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Autorizados / Aprovados</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">
              {currentSubTab === 'credentials' 
                ? credentialRequests.filter(r => r.status === 'APPROVED').length 
                : formSubmissions.filter(r => r.status === 'APPROVED').length}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md p-6 rounded-2xl border border-slate-100 dark:border-zinc-800/60 shadow-sm flex items-center gap-4 transition-all duration-300">
          <div className="w-12 h-12 bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 rounded-xl flex items-center justify-center">
            <XCircle size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Recusados / Negados</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">
              {currentSubTab === 'credentials' 
                ? credentialRequests.filter(r => r.status === 'REJECTED').length 
                : formSubmissions.filter(r => r.status === 'REJECTED').length}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {currentSubTab === 'credentials' ? (
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md rounded-3xl border border-slate-100 dark:border-zinc-800/60 shadow-sm overflow-hidden transition-all duration-300">
          <div className="p-6 border-b border-slate-100 dark:border-zinc-800/60 bg-slate-50/50 dark:bg-zinc-900/50 flex items-center gap-2">
            <Users size={18} className="text-slate-500 dark:text-zinc-400" />
            <h2 className="font-bold text-slate-800 dark:text-white">Solicitações de Credenciais Extras</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800/60 text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider bg-slate-50/30 dark:bg-zinc-900/40">
                  <th className="py-4 px-6">Expositor / Estande</th>
                  <th className="py-4 px-6">Tipo / Limite</th>
                  <th className="py-4 px-6">Qtd Solicitada</th>
                  <th className="py-4 px-6">Motivo / Justificativa</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-sm">
                {filteredCreds.length > 0 ? (
                  filteredCreds.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-800 dark:text-white">{req.exhibitorName}</div>
                        <div className="text-xs text-slate-400 dark:text-zinc-500 font-semibold mt-0.5">Estande: {req.standNumber}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-700 dark:text-zinc-300">{req.credentialType}</div>
                        <div className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">Limite atual: {req.currentLimit} un.</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-red-500 dark:text-red-400">+{req.requestedQty}</div>
                        <div className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">Proposta total: {req.currentLimit + req.requestedQty} un.</div>
                      </td>
                      <td className="py-4 px-6 max-w-xs">
                        <p className="text-xs text-slate-600 dark:text-zinc-400 italic leading-relaxed line-clamp-2" title={req.justification}>
                          "{req.justification}"
                        </p>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-bold inline-block",
                          req.status === 'PENDING' && "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30",
                          req.status === 'APPROVED' && "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30",
                          req.status === 'REJECTED' && "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30"
                        )}>
                          {req.status === 'PENDING' && 'Pendente'}
                          {req.status === 'APPROVED' && 'Aprovado'}
                          {req.status === 'REJECTED' && 'Recusado'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {req.status === 'PENDING' ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleRejectCred(req.id)}
                              className="p-2 bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                              title="Recusar"
                            >
                              <X size={16} />
                            </button>
                            <button
                              onClick={() => handleApproveCred(req.id)}
                              className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors shadow-sm"
                              title="Aprovar"
                            >
                              <Check size={16} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase">Finalizado</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400 dark:text-zinc-500 font-medium">
                      Nenhuma solicitação encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900/30 dark:backdrop-blur-md rounded-3xl border border-slate-100 dark:border-zinc-800/60 shadow-sm overflow-hidden transition-all duration-300">
          <div className="p-6 border-b border-slate-100 dark:border-zinc-800/60 bg-slate-50/50 dark:bg-zinc-900/50 flex items-center gap-2">
            <FileText size={18} className="text-slate-500 dark:text-zinc-400" />
            <h2 className="font-bold text-slate-800 dark:text-white">Aprovação de Formulários Enviados</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800/60 text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider bg-slate-50/30 dark:bg-zinc-900/40">
                  <th className="py-4 px-6">Expositor / Estande</th>
                  <th className="py-4 px-6">Formulário</th>
                  <th className="py-4 px-6">Data de Envio</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-sm">
                {filteredForms.length > 0 ? (
                  filteredForms.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-800 dark:text-white">{sub.exhibitorName}</div>
                        <div className="text-xs text-slate-400 dark:text-zinc-500 font-semibold mt-0.5">Estande: {sub.standNumber}</div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-700 dark:text-zinc-300">
                        {sub.formName}
                      </td>
                      <td className="py-4 px-6 text-slate-500 dark:text-zinc-500 text-xs font-semibold">
                        {sub.date}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-bold inline-block",
                          sub.status === 'PENDING' && "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30",
                          sub.status === 'APPROVED' && "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30",
                          sub.status === 'REJECTED' && "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30"
                        )}>
                          {sub.status === 'PENDING' && 'Pendente'}
                          {sub.status === 'APPROVED' && 'Aprovado'}
                          {sub.status === 'REJECTED' && 'Recusado'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedSubmission(sub)}
                            className="p-2 bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
                            title="Visualizar Respostas"
                          >
                            <Eye size={16} />
                          </button>
                          {sub.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleRejectForm(sub.id)}
                                className="p-2 bg-red-50 dark:bg-red-950/40 text-red-500 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                                title="Recusar"
                              >
                                <X size={16} />
                              </button>
                              <button
                                onClick={() => handleApproveForm(sub.id)}
                                className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors shadow-sm"
                                title="Aprovar"
                              >
                                <Check size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-slate-400 dark:text-zinc-500 font-medium">
                      Nenhum envio encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-950 w-full max-w-2xl rounded-3xl p-8 shadow-2xl border border-transparent dark:border-zinc-800/60 relative">
            <button
              onClick={() => setSelectedSubmission(null)}
              className="absolute top-6 right-6 p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-slate-400 dark:text-zinc-500"
            >
              <X size={20} />
            </button>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Respostas Enviadas</h3>
            <p className="text-slate-400 dark:text-zinc-500 text-xs mt-1">Expositor: <span className="font-bold text-slate-700 dark:text-zinc-300">{selectedSubmission.exhibitorName}</span> (Estande {selectedSubmission.standNumber})</p>

            <div className="mt-8 space-y-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {selectedSubmission.submittedData.map((data, idx) => (
                <div key={idx} className="space-y-1.5 p-4 bg-slate-50 dark:bg-zinc-900/40 rounded-2xl border border-slate-100 dark:border-zinc-800/60">
                  <p className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wide">{data.label}</p>
                  {data.type === 'file' ? (
                    <div className="flex items-center justify-between bg-white dark:bg-zinc-900/30 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/60 shadow-sm mt-1">
                      <span className="font-semibold text-slate-800 dark:text-zinc-300 text-sm flex items-center gap-2">
                        <FileText size={16} className="text-emerald-500" />
                        {data.value}
                      </span>
                      <button className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:text-emerald-700 dark:hover:text-emerald-300">
                        <Download size={14} /> Download
                      </button>
                    </div>
                  ) : (
                    <p className="font-semibold text-slate-800 dark:text-zinc-300 text-sm leading-relaxed">{data.value}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 uppercase">Status: {selectedSubmission.status}</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="px-5 py-2.5 text-slate-500 dark:text-zinc-400 font-bold text-sm hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl transition-all"
                >
                  Fechar
                </button>
                {selectedSubmission.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => {
                        handleRejectForm(selectedSubmission.id);
                        setSelectedSubmission(null);
                      }}
                      className="px-5 py-2.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl transition-all"
                    >
                      Recusar Projeto
                    </button>
                    <button
                      onClick={() => {
                        handleApproveForm(selectedSubmission.id);
                        setSelectedSubmission(null);
                      }}
                      className="px-5 py-2.5 bg-[#00D26A] hover:bg-[#00B85C] text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-emerald-500/10"
                    >
                      Aprovar Projeto
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
