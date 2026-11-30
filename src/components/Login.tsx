import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLogin: (user: any) => void;
  onBack: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onBack }) => {
  const [email, setEmail] = useState('thiago@euvou.net.br');
  const [password, setPassword] = useState('123euvou');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login
    onLogin({
      id: '1',
      name: 'Thiago Lima',
      email: email,
      role: 'admin',
      avatar: 'https://picsum.photos/seed/willian/200'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" /> Voltar
        </button>
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-40 h-16 flex items-center justify-center">
              <svg viewBox="0 0 100 40" className="w-full h-full">
                <path d="M10 30 Q 25 10 40 30 T 70 30" fill="none" stroke="#00D26A" strokeWidth="4" />
                <text x="10" y="35" fontFamily="Montserrat" fontWeight="bold" fontSize="24" fill="#000">euVou</text>
              </svg>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 font-display">
            Administrativo euVou<br />Manual do Expositor
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-12 pr-4 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="seu@email.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-sm font-semibold text-slate-700">Senha</label>
              <button type="button" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">Esqueceu a senha?</button>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-12 pr-12 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="••••••••"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#00D26A] hover:bg-[#00B85C] text-white py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
};
