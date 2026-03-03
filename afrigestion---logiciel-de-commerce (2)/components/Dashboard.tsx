
import React from 'react';
import { AppState } from '../types';
import { 
  TrendingUp, 
  AlertTriangle, 
  ShoppingCart, 
  Package, 
  Smartphone,
  ArrowUpRight, 
  ArrowDownRight,
  CheckCircle2,
  BarChart3
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const { products, sales, expenses, contacts, config } = state;

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.date.startsWith(today));
  const totalTodaySales = todaySales.reduce((sum, s) => sum + s.total, 0);

  const lowStockProducts = products.filter(p => p.stock <= p.minStock);
  const totalDebts = contacts.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);
  
  // Calculate revenue per day for chart
  const salesByDate = sales.reduce((acc: any, sale) => {
    const date = sale.date.split('T')[0];
    acc[date] = (acc[date] || 0) + sale.total;
    return acc;
  }, {});

  const chartData = Object.entries(salesByDate)
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  const stats = [
    { 
      label: "Recette Jour (Double Affichage)", 
      value: `${totalTodaySales.toLocaleString()} ${config.currency}`, 
      secondaryValue: `${(totalTodaySales / config.exchangeRate).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${config.secondaryCurrency}`,
      icon: TrendingUp, 
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      trend: `Taux: 1 ${config.secondaryCurrency} = ${config.exchangeRate} ${config.currency}`
    },
    { 
      label: "Réconciliation Mobile Money", 
      value: `${todaySales.filter(s => ['mpesa', 'airtel', 'mobile_money'].includes(s.paymentMethod)).reduce((sum, s) => sum + s.total, 0).toLocaleString()} ${config.currency}`, 
      secondaryValue: `M-Pesa: ${todaySales.filter(s => s.paymentMethod === 'mpesa').reduce((sum, s) => sum + s.total, 0).toLocaleString()} | Airtel: ${todaySales.filter(s => s.paymentMethod === 'airtel').reduce((sum, s) => sum + s.total, 0).toLocaleString()}`,
      icon: Smartphone, 
      color: "text-blue-600",
      bg: "bg-blue-50",
      trend: "Suivi séparé"
    },
    { 
      label: "Dettes Clients", 
      value: `${totalDebts.toLocaleString()} ${config.currency}`, 
      secondaryValue: `${contacts.filter(c => c.balance > 0).length} clients endettés`,
      icon: AlertTriangle, 
      color: "text-red-600",
      bg: "bg-red-50",
      trend: "Action requise"
    },
    { 
      label: "Alertes Inventaire", 
      value: lowStockProducts.length, 
      secondaryValue: lowStockProducts.length > 0 ? `${lowStockProducts.length} articles à commander` : "Stock optimal",
      icon: Package, 
      color: lowStockProducts.length > 0 ? "text-amber-600" : "text-emerald-600",
      bg: lowStockProducts.length > 0 ? "bg-amber-50" : "bg-emerald-50",
      trend: lowStockProducts.length > 0 ? "Rupture imminente" : "OK"
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Tableau de Bord</h2>
          <p className="text-slate-500 font-medium">Aperçu analytique de <span className="text-emerald-600 font-bold">{config.name}</span></p>
        </div>
        <div className="text-right no-print">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dernière mise à jour</p>
          <p className="text-sm font-bold text-slate-700">{new Date().toLocaleTimeString('fr-FR')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="card-professional p-6 flex flex-col justify-between h-44 group">
            <div className="flex justify-between items-start">
              <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl transition-transform group-hover:scale-110`}>
                <stat.icon size={24} />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-widest ${stat.color}`}>{stat.trend}</span>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1">{stat.secondaryValue}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card-professional p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase tracking-widest text-xs">
              <TrendingUp size={16} className="text-emerald-500" />
              Performance Commerciale (7j)
            </h3>
            <div className="flex gap-4">
               <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Ventes</span>
               </div>
            </div>
          </div>
          <div className="h-72 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    fontSize={10} 
                    tickMargin={10} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => new Date(val).toLocaleDateString('fr-FR', { weekday: 'short' })}
                  />
                  <YAxis 
                    fontSize={10} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `${val.toLocaleString()}`} 
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="total" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 italic">
                <BarChart3 size={48} className="mb-2 opacity-20" />
                <p className="text-sm">Données insuffisantes</p>
              </div>
            )}
          </div>
        </div>

        <div className="card-professional p-8 flex flex-col">
          <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase tracking-widest text-xs mb-8">
            <AlertTriangle size={16} className="text-amber-500" />
            Alertes Prioritaires
          </h3>
          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-red-200 transition-colors group">
                  <div className="min-w-0">
                    <p className="text-sm font-black text-slate-800 truncate">{p.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Seuil: {p.minStock} {p.unit}</p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-lg font-black text-red-600 leading-none">{p.stock}</p>
                    <p className="text-[8px] text-red-400 font-black uppercase">{p.unit}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-300 italic py-12">
                <CheckCircle2 size={48} className="mb-2 opacity-20 text-emerald-500" />
                <p className="text-sm">Tout est en ordre</p>
              </div>
            )}
          </div>
          {lowStockProducts.length > 0 && (
            <button className="mt-6 w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all">
              Gérer le réapprovisionnement
            </button>
          )}
        </div>
      </div>
      
      <div className="card-professional overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Transactions Récentes</h3>
          <button className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Voir tout l'historique</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID Transaction</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Heure</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Méthode</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Montant Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sales.slice(0, 8).map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5 text-xs font-mono font-bold text-slate-400 group-hover:text-slate-900 transition-colors">#{sale.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-8 py-5">
                    <div className="text-sm font-bold text-slate-700">{new Date(sale.date).toLocaleDateString('fr-FR')}</div>
                    <div className="text-[10px] text-slate-400 font-medium">{new Date(sale.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1">
                      <span className={`w-fit px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                        sale.paymentMethod === 'cash' ? 'bg-amber-50 text-amber-600' :
                        sale.paymentMethod === 'mobile_money' ? 'bg-blue-50 text-blue-600' :
                        sale.paymentMethod === 'credit' ? 'bg-red-50 text-red-600' :
                        'bg-indigo-50 text-indigo-600'
                      }`}>
                        {sale.paymentMethod.replace('_', ' ')}
                      </span>
                      <span className={`text-[8px] font-bold uppercase ${sale.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {sale.paymentStatus === 'paid' ? 'Payé' : sale.paymentStatus === 'partial' ? 'Partiel' : 'Impayé'}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <p className="text-sm font-black text-slate-900">
                      {(sale.total / (sale.currency === config.secondaryCurrency ? sale.exchangeRate : 1)).toLocaleString(undefined, { maximumFractionDigits: 2 })} {sale.currency}
                    </p>
                    {sale.currency === config.secondaryCurrency && (
                      <p className="text-[9px] text-slate-400 font-bold">{sale.total.toLocaleString()} {config.currency}</p>
                    )}
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-300 italic">
                     Aucune transaction enregistrée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
