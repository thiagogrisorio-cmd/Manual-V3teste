import React from 'react';
import { CheckCircle } from 'lucide-react';

export const PricingPage: React.FC<{onBack: () => void}> = ({ onBack }) => {
  return (
    <div className="p-12">
      <button onClick={onBack} className="mb-8 text-emerald-600 hover:underline">← Voltar</button>
      <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">Planos</h2>
      <div className="grid md:grid-cols-3 gap-8">
        {[
          { name: 'Básico', events: 'Até 5 eventos', price: 'R$ 499' },
          { name: 'Pro', events: 'Até 20 eventos', price: 'R$ 1.499' },
          { name: 'Enterprise', events: 'Eventos ilimitados', price: 'Sob consulta' },
        ].map((plan) => (
          <div key={plan.name} className="border border-slate-200 p-8 rounded-2xl hover:border-emerald-500 transition-all">
            <h3 className="text-2xl font-bold mb-4">{plan.name}</h3>
            <p className="text-slate-600 mb-6">{plan.events}</p>
            <p className="text-4xl font-bold mb-8">{plan.price}</p>
            <button className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700">Comprar</button>
          </div>
        ))}
      </div>
    </div>
  );
};
