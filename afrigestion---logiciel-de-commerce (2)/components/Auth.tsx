
import React, { useState } from 'react';
import { User } from '../types';
import { Lock, User as UserIcon, ShieldCheck } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simplified auth: username 'admin' or 'staff' with any non-empty password
    if ((username === 'admin' || username === 'staff') && password.length > 0) {
      onLogin({
        id: crypto.randomUUID(),
        username,
        role: username === 'admin' ? 'admin' : 'staff'
      });
    } else {
      setError('Identifiants incorrects. Utilisez "admin" ou "staff".');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-emerald-500 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/20 rotate-12">
             <ShieldCheck size={40} className="text-white" />
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-2">AfriGestion</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Système de Gestion Pro</p>
        </div>

        <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-black/50 border border-white/10">
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Identifiant</label>
              <div className="relative group">
                <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" size={20} />
                <input 
                  required
                  type="text" 
                  placeholder="admin ou staff"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-slate-800 transition-all"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Mot de passe</label>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" size={20} />
                <input 
                  required
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-slate-800 transition-all"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold text-center border border-red-100 animate-shake">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-lg uppercase tracking-widest hover:bg-emerald-600 shadow-2xl shadow-black/20 active:scale-95 transition-all"
            >
              Accéder au Système
            </button>
          </form>
          
          <div className="mt-10 pt-8 border-t border-slate-50 text-center">
            <div className="flex items-center justify-center gap-2 text-slate-300 text-[10px] font-black uppercase tracking-widest">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Base de données locale chiffrée</span>
            </div>
          </div>
        </div>
        
        <p className="mt-12 text-center text-slate-600 text-[10px] font-bold uppercase tracking-widest">
          AfriGestion Pro &bull; Conçu pour l'Afrique
        </p>
      </div>
    </div>
  );
};

export default Auth;
