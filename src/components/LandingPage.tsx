import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle, Building2, Wrench, Ruler, Star, Smartphone } from 'lucide-react';

interface LandingPageProps {
  onNavigateToLogin: () => void;
  onNavigateToPricing: () => void;
  onNavigateToContact: () => void;
  onNavigateToWorkspace: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToLogin, onNavigateToPricing, onNavigateToContact, onNavigateToWorkspace }) => {
  return (
    <div className="min-h-screen bg-white">
      <nav className="flex items-center justify-between px-8 py-6 sticky top-0 bg-white z-50 shadow-sm">
        <div className="text-2xl font-bold text-emerald-600">euVou</div>
        <div className="flex gap-4">
          <button onClick={onNavigateToPricing} className="text-slate-600 hover:text-emerald-600">Planos</button>
          <button onClick={onNavigateToContact} className="text-slate-600 hover:text-emerald-600">Contato</button>
          <button onClick={onNavigateToWorkspace} className="bg-white text-emerald-600 border border-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-50">Acessar meu Workspace</button>
        </div>
      </nav>

      <header className="px-8 py-20 text-center bg-slate-50">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-bold text-slate-900 mb-6"
        >
          Manual do Expositor euVou
        </motion.h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
          A solução completa para gestão de expositores, prestadores e manuais do seu evento.
        </p>
        <p className="text-lg text-slate-700 mb-10 max-w-3xl mx-auto">
          O Manual do Expositor euVou foi criado para facilitar a organização de eventos e centralizar toda a operação em um único lugar, trazendo mais controle, agilidade e profissionalismo para organizadores, expositores e prestadores de serviços.
        </p>
        <button onClick={onNavigateToPricing} className="bg-emerald-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-emerald-700 flex items-center gap-2 mx-auto">
          Conheça nossos planos <ArrowRight size={20} />
        </button>
      </header>

      <section className="px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">O que o Manual do Expositor euVou oferece para o organizador</h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {[
            'Criação e configuração de eventos e manuais de forma rápida e intuitiva',
            'Dashboard completo para visualização e acompanhamento de tudo em tempo real',
            'Gestão financeira 100% realizada pela euVou',
            'Receba os valores diretamente na sua conta, com extrato completo e detalhado',
            'Envio de alertas, comunicados e avisos para expositores e prestadores'
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3">
              <CheckCircle className="text-emerald-500 mt-1" size={20} />
              <p className="text-slate-700">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-8 py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <Building2 className="text-emerald-600 mb-4" size={40} />
            <h3 className="text-xl font-bold mb-4">Experiência para o Expositor</h3>
            <ul className="space-y-2 text-slate-600">
              <li>Solicitação e impressão de credenciais</li>
              <li>Solicitação de serviços e produtos</li>
              <li>Pagamento de taxas obrigatórias e extras</li>
              <li>Acompanhamento de pedidos e histórico financeiro</li>
            </ul>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <Wrench className="text-emerald-600 mb-4" size={40} />
            <h3 className="text-xl font-bold mb-4">Área para Prestadores</h3>
            <ul className="space-y-2 text-slate-600">
              <li>Solicitação de credenciais</li>
              <li>Visualização e controle de demandas</li>
              <li>Pagamento de taxas da operação</li>
            </ul>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <Ruler className="text-emerald-600 mb-4" size={40} />
            <h3 className="text-xl font-bold mb-4">Módulo Projetos euVou</h3>
            <p className="text-slate-600 mb-2">Sistema completo para:</p>
            <ul className="space-y-2 text-slate-600">
              <li>Entrega de projetos de estandes</li>
              <li>Organização de documentos</li>
              <li>Análise e aprovação com histórico</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="px-8 py-20 text-center">
        <Star className="text-emerald-500 mx-auto mb-6" size={48} />
        <h2 className="text-3xl font-bold mb-6">Faça você mesmo ou conte com nosso suporte premium</h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10">
          Você pode configurar tudo sozinho com autonomia total ou contratar nosso Suporte Premium, onde nossa equipe faz toda a configuração e operação por você.
        </p>
        <button onClick={onNavigateToContact} className="bg-emerald-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-emerald-700">
          Consulte um especialista
        </button>
      </section>

      <footer className="px-8 py-10 bg-slate-900 text-white text-center">
        <Smartphone className="mx-auto mb-4" size={32} />
        <p className="text-lg font-semibold mb-6">euVou — mais organização, mais controle e mais facilidade para o seu evento.</p>
        <button onClick={onNavigateToLogin} className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700">Administração euVou</button>
      </footer>
    </div>
  );
};
