import React, { useState } from 'react';
import { ArrowLeft, Check, X, CreditCard, Building, Calendar, Mail, FileText } from 'lucide-react';
import { motion } from 'motion/react';

interface CreateEventWizardProps {
  onBack: () => void;
  onCreate: (data: any) => void;
}

export const CreateEventWizard: React.FC<CreateEventWizardProps> = ({ onBack, onCreate }) => {
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    deactivationMessage: 'O acesso (login) ao Manual do Expositor foi encerrado. Caso precise de ajuda ou informações adicionais, entre em contato com a organização do evento.',
    manualAccessDates: { start: '', end: '' },
    ccEmails: [] as string[],
    enableCC: false,
    paymentMethods: { boleto: false, pix: false, creditCard: false },
    financial: { companyName: '', cnpj: '', agency: '', account: '' }
  });

  const [visibleSections, setVisibleSections] = useState({
    name: true,
    email: false,
    date: false,
    finance: false
  });

  const togglePayment = (method: keyof typeof formData.paymentMethods) => {
    setFormData(prev => ({ ...prev, paymentMethods: { ...prev.paymentMethods, [method]: !prev.paymentMethods[method] } }));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors">
          <ArrowLeft size={20} /> Voltar
        </button>

        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-slate-900">Vamos criar seu novo evento?</h1>
          <p className="text-slate-500">Siga os passos abaixo, você vai ver como é fácil.</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-10">
          {/* Step 1: Nome */}
          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2"><FileText className="text-emerald-500" /> Qual o nome desse novo evento?</h3>
            <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} onKeyDown={(e) => { if (e.key === 'Enter' && formData.name) setVisibleSections(prev => ({...prev, email: true})) }} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Nome do evento" />
            {formData.name && (
              <button onClick={() => setVisibleSections(prev => ({...prev, email: true}))} className="bg-emerald-600 text-white px-6 py-2 rounded-xl text-sm font-semibold">Salvar e continuar</button>
            )}
            {formData.name && <p className="text-sm text-slate-500">Link: <span className="font-mono text-emerald-600">manual.euvou.net.br/{formData.name.toLowerCase().replace(/\s+/g, '-')}</span></p>}
          </section>

          {/* Step 2: Email */}
          {visibleSections.email && (
            <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 border-t border-slate-100 pt-8">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2"><Mail className="text-emerald-500" /> E-mail do evento</h3>
              <p className="text-sm text-slate-500">Esse será o email padrão para disparos do seu evento:</p>
              <p className="text-slate-600 font-medium">
                <span className="font-mono bg-slate-100 px-2 py-1 rounded">{formData.name ? formData.name.toLowerCase().replace(/\s+/g, '-') : 'nome-do-evento'}@euvou.net.br</span>
              </p>
              <p className="text-sm text-slate-500">Você quer receber uma cópia?</p>
              
              <div className="flex items-center gap-4">
                <span className={`text-sm font-semibold ${!formData.enableCC ? 'text-emerald-600' : 'text-slate-400'}`}>NÃO</span>
                <button onClick={() => setFormData({...formData, enableCC: !formData.enableCC})} className={`w-12 h-6 rounded-full transition-colors ${formData.enableCC ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${formData.enableCC ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
                <span className={`text-sm font-semibold ${formData.enableCC ? 'text-emerald-600' : 'text-slate-400'}`}>SIM</span>
              </div>
              
              {formData.enableCC && (
                <div className="space-y-2">
                  <p className="text-sm text-slate-500">Adicione os emails para cópia (digite o email e dê enter). Você pode adicionar mais de um email.</p>
                  <input type="email" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" placeholder="exemplo@email.com" onKeyDown={(e) => { if (e.key === 'Enter') { if (e.currentTarget.value) { setFormData({...formData, ccEmails: [...formData.ccEmails, e.currentTarget.value]}); e.currentTarget.value = ''; } else { setVisibleSections(prev => ({...prev, date: true})); } } }} />
                  <div className="flex gap-2 flex-wrap mt-2">
                    {formData.ccEmails.map((email, i) => (
                      <span key={i} className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full flex items-center gap-2 text-sm">{email} <X size={14} className="cursor-pointer hover:text-red-500" onClick={() => setFormData({...formData, ccEmails: formData.ccEmails.filter((_, idx) => idx !== i)})} /></span>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => setVisibleSections(prev => ({...prev, date: true}))} className="bg-emerald-600 text-white px-6 py-2 rounded-xl text-sm font-semibold">Salvar e continuar</button>
            </motion.section>
          )}

          {/* Step 3: Datas */}
          {visibleSections.date && (
            <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 border-t border-slate-100 pt-8">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2"><Calendar className="text-emerald-500" /> Qual a data inicial e final do evento?</h3>
              <div className="grid grid-cols-2 gap-4">
                <input type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} onKeyDown={(e) => { if (e.key === 'Enter' && formData.startDate && formData.endDate) setVisibleSections(prev => ({...prev, finance: true})) }} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl" />
                <input type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} onKeyDown={(e) => { if (e.key === 'Enter' && formData.startDate && formData.endDate) setVisibleSections(prev => ({...prev, finance: true})) }} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl" />
              </div>
              <p className="text-sm text-slate-500">Na data final, desativaremos o manual automaticamente. Abaixo está nossa sugestão de mensagem de encerramento. Caso não esteja satisfeito, fique a vontade para alterar:</p>
              <textarea value={formData.deactivationMessage} onChange={(e) => setFormData({...formData, deactivationMessage: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl h-24" />
              {formData.startDate && formData.endDate && (
                <button onClick={() => setVisibleSections(prev => ({...prev, finance: true}))} className="bg-emerald-600 text-white px-6 py-2 rounded-xl text-sm font-semibold">Salvar e continuar</button>
              )}
            </motion.section>
          )}

          {/* Step 4: Financeiro */}
          {visibleSections.finance && (
            <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-6 border-t border-slate-100 pt-8">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2"><CreditCard className="text-emerald-500" /> Financeiro</h3>
              <p className="text-slate-600">A euVou disponibilizará as formas de pagamento para o seu evento. Você receberá os valores e extratos dos pagamentos realizados. Se você ainda não tem essa informação, acesse depois Configuração do evento no menu principal e inclua esses dados.</p>
              
              <div className="space-y-2">
                <p className="font-semibold text-slate-700">Quais formas de pagamento você quer ativar?</p>
                <div className="grid grid-cols-3 gap-4">
                  {['Boleto', 'PIX', 'Cartão de Crédito'].map(m => (
                    <button key={m} onClick={() => togglePayment(m.toLowerCase() as keyof typeof formData.paymentMethods)} className={`p-4 rounded-2xl border transition-all ${formData.paymentMethods[m.toLowerCase() as keyof typeof formData.paymentMethods] ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 border-slate-100'}`}>{m}</button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                <p className="text-sm text-slate-600">Coloque abaixo as informações da conta que temos que realizar o split de pagamento. Por padrão os repasses serão feitos todas as terças e sextas-feiras. Na transferência já ocorrerá o desconto automático da taxa de transferência de 2% do valor enviado no split.</p>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Nome da empresa" className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, companyName: e.target.value}})}/>
                  <input type="text" placeholder="CNPJ" className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, cnpj: e.target.value}})}/>
                  <input type="text" placeholder="Agência" className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, agency: e.target.value}})}/>
                  <input type="text" placeholder="Conta" className="p-4 bg-white border border-slate-100 rounded-xl" onChange={(e) => setFormData({...formData, financial: {...formData.financial, account: e.target.value}})}/>
                </div>
              </div>
              <button onClick={() => onCreate(formData)} className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]">Criar Evento</button>
            </motion.section>
          )}
        </div>
      </div>
    </div>
  );
};
