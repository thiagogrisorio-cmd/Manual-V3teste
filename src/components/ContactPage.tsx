import React from 'react';
import { Mail, MessageCircle } from 'lucide-react';

export const ContactPage: React.FC<{onBack: () => void}> = ({ onBack }) => {
  return (
    <div className="p-12 max-w-2xl mx-auto">
      <button onClick={onBack} className="mb-8 text-emerald-600 hover:underline">← Voltar</button>
      <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">Fale com um especialista</h2>
      <div className="flex flex-col gap-6">
        <a href="mailto:manual@euvou.net.br" className="flex items-center gap-4 p-6 border rounded-xl hover:bg-slate-50">
          <Mail className="text-emerald-600" size={32} />
          <div>
            <h3 className="font-bold text-lg">E-mail</h3>
            <p className="text-slate-600">manual@euvou.net.br</p>
          </div>
        </a>
        <a href="https://wa.me/5511999999999" className="flex items-center gap-4 p-6 border rounded-xl hover:bg-slate-50">
          <MessageCircle className="text-emerald-600" size={32} />
          <div>
            <h3 className="font-bold text-lg">WhatsApp</h3>
            <p className="text-slate-600">(11) 99999-9999</p>
          </div>
        </a>
      </div>
    </div>
  );
};
