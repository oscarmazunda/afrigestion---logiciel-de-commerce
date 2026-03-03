
import React from 'react';
import { AppView, User } from '../types';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  CalendarDays
} from 'lucide-react';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  onLogout: () => void;
  user: User | null;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, onLogout, user }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: AppView.POS, label: 'Caisse / Ventes', icon: ShoppingCart },
    { id: AppView.DAILY_SALES, label: 'Ventes Journalières', icon: CalendarDays },
    { id: AppView.STOCK, label: 'Gestion Stock', icon: Package },
    { id: AppView.CONTACTS, label: 'Clients & Fournisseurs', icon: Users },
    { id: AppView.ACCOUNTING, label: 'Comptabilité', icon: BarChart3 },
    { id: AppView.SETTINGS, label: 'Paramètres', icon: Settings },
  ];

  return (
    <aside className="w-72 bg-slate-950 text-white flex flex-col no-print h-screen sticky top-0 shrink-0 border-r border-white/5">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
             <Package size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tighter">AfriGestion</h1>
        </div>
        <p className="text-[10px] text-emerald-500/60 uppercase tracking-[0.2em] font-black ml-1">Pro Edition v1.0</p>
      </div>

      <nav className="flex-1 mt-4 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Menu Principal</p>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group ${
              currentView === item.id 
                ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-900/40' 
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <item.icon size={20} className={currentView === item.id ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400 transition-colors'} />
            <span className="font-bold text-sm tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 mt-auto">
        <div className="bg-white/5 rounded-3xl p-4 border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-sm font-black text-white shadow-inner">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-black truncate text-white">{user?.username}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-3 text-slate-400 hover:text-white hover:bg-red-500 rounded-2xl transition-all text-xs font-black uppercase tracking-widest"
          >
            <LogOut size={16} />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
