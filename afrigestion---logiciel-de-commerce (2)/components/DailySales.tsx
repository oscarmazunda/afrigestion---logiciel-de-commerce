
import React, { useState } from 'react';
import { AppState, Sale } from '../types';
import { Printer, Calendar, Wallet, Smartphone, CreditCard, ChevronLeft, ChevronRight, FileDown } from 'lucide-react';

interface DailySalesProps {
  state: AppState;
}

const DailySales: React.FC<DailySalesProps> = ({ state }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const dailySales = state.sales.filter(s => s.date.startsWith(selectedDate));
  
  const totals = dailySales.reduce((acc, sale) => {
    acc.total += sale.total;
    if (sale.paymentMethod === 'cash') acc.cash += sale.total;
    if (['mobile_money', 'mpesa', 'airtel'].includes(sale.paymentMethod)) acc.mobile += sale.total;
    if (sale.paymentMethod === 'mpesa') acc.mpesa += sale.total;
    if (sale.paymentMethod === 'airtel') acc.airtel += sale.total;
    if (sale.paymentMethod === 'card') acc.card += sale.total;
    return acc;
  }, { total: 0, cash: 0, mobile: 0, mpesa: 0, airtel: 0, card: 0 });

  const handlePrint = () => {
    window.print();
  };

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 no-print">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Ventes Journalières</h2>
          <p className="text-slate-500 font-medium text-sm">Analyse détaillée des transactions par période.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm p-1">
            <button onClick={() => changeDate(-1)} className="p-2.5 hover:bg-slate-50 text-slate-400 hover:text-emerald-600 transition-colors">
              <ChevronLeft size={20} />
            </button>
            <div className="relative flex items-center px-4 gap-3 border-x border-slate-100">
              <Calendar size={18} className="text-emerald-500" />
              <input 
                type="date" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)}
                className="font-black outline-none text-xs uppercase tracking-widest bg-transparent"
              />
            </div>
            <button onClick={() => changeDate(1)} className="p-2.5 hover:bg-slate-50 text-slate-400 hover:text-emerald-600 transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
          <button 
            onClick={handlePrint}
            className="btn-primary"
          >
            <FileDown size={18} /> Exporter PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 no-print">
        <div className="card-professional p-6 border-l-4 border-l-emerald-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Chiffre d'Affaires (Double)</p>
          <p className="text-2xl font-black text-slate-900">{totals.total.toLocaleString()} <span className="text-xs font-normal text-slate-400">{state.config.currency}</span></p>
          <p className="text-sm font-bold text-emerald-600">{(totals.total / state.config.exchangeRate).toLocaleString(undefined, { maximumFractionDigits: 2 })} {state.config.secondaryCurrency}</p>
          <div className="mt-2 text-[10px] text-emerald-600 font-black uppercase tracking-widest">{dailySales.length} Transactions</div>
        </div>
        <div className="card-professional p-6 flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Wallet size={20} /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Espèces</p>
              <p className="text-lg font-black text-slate-900">{totals.cash.toLocaleString()}</p>
            </div>
          </div>
          <p className="text-[10px] font-bold text-slate-400">~ {(totals.cash / state.config.exchangeRate).toLocaleString(undefined, { maximumFractionDigits: 2 })} {state.config.secondaryCurrency}</p>
        </div>
        <div className="card-professional p-6 flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Smartphone size={20} /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mobile Money</p>
              <p className="text-lg font-black text-slate-900">{totals.mobile.toLocaleString()}</p>
            </div>
          </div>
          <div className="flex justify-between text-[9px] font-black uppercase tracking-tighter text-slate-400">
            <span>M-Pesa: {totals.mpesa.toLocaleString()}</span>
            <span>Airtel: {totals.airtel.toLocaleString()}</span>
          </div>
        </div>
        <div className="card-professional p-6 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><CreditCard size={20} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Carte Bancaire</p>
            <p className="text-lg font-black text-slate-900">{totals.card.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Transactions Table UI */}
      <div className="card-professional overflow-hidden no-print">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-black text-xs text-slate-700 uppercase tracking-widest">Journal des transactions</h3>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {new Date(selectedDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Heure</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Référence</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Articles</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mode Paiement</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {dailySales.length > 0 ? (
                dailySales.map(sale => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-5 text-sm font-bold text-slate-500">{new Date(sale.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="px-8 py-5 font-mono font-black text-[10px] text-slate-400 group-hover:text-emerald-600 transition-colors">#{sale.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-8 py-5 text-sm font-medium text-slate-600">
                      {sale.items.length} {sale.items.length > 1 ? 'articles' : 'article'}
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        sale.paymentMethod === 'cash' ? 'bg-amber-50 text-amber-700' :
                        ['mobile_money', 'mpesa', 'airtel'].includes(sale.paymentMethod) ? 'bg-blue-50 text-blue-700' :
                        sale.paymentMethod === 'credit' ? 'bg-red-50 text-red-600' :
                        'bg-indigo-50 text-indigo-700'
                      }`}>
                        {sale.paymentMethod.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right font-black text-slate-900 text-lg">
                      {sale.total.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">{state.config.currency}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <div className="max-w-xs mx-auto">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                        <Calendar size={32} />
                      </div>
                      <p className="text-slate-400 font-bold italic">Aucune vente enregistrée pour cette journée.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PROFRESSIONAL PDF VIEW */}
      <div className="print-only">
        <div className="report-header flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-emerald-600 uppercase mb-1">{state.config.name}</h1>
            <p className="text-slate-500 text-sm font-medium">{state.config.address} • {state.config.phone}</p>
          </div>
          <div className="text-right">
            <div className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-black text-sm uppercase mb-1">Rapport de Ventes</div>
            <p className="text-xs font-bold text-slate-400">{new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="report-card !mb-0 border-l-4 border-l-emerald-500 bg-emerald-50/30">
            <p className="text-[10px] font-black text-emerald-700 uppercase mb-1">Recette Totale</p>
            <p className="text-xl font-black text-slate-900">{totals.total.toLocaleString()} {state.config.currency}</p>
            <p className="text-xs font-bold text-emerald-600">{(totals.total / state.config.exchangeRate).toLocaleString(undefined, { maximumFractionDigits: 2 })} {state.config.secondaryCurrency}</p>
          </div>
          <div className="report-card !mb-0 border-l-4 border-l-amber-500 bg-amber-50/30">
            <p className="text-[10px] font-black text-amber-700 uppercase mb-1">Total Espèces</p>
            <p className="text-xl font-black text-slate-900">{totals.cash.toLocaleString()} {state.config.currency}</p>
          </div>
          <div className="report-card !mb-0 border-l-4 border-l-blue-500 bg-blue-50/30">
            <p className="text-[10px] font-black text-blue-700 uppercase mb-1">M-Pesa</p>
            <p className="text-xl font-black text-slate-900">{totals.mpesa.toLocaleString()} {state.config.currency}</p>
          </div>
          <div className="report-card !mb-0 border-l-4 border-l-red-500 bg-red-50/30">
            <p className="text-[10px] font-black text-red-700 uppercase mb-1">Airtel Money</p>
            <p className="text-xl font-black text-slate-900">{totals.airtel.toLocaleString()} {state.config.currency}</p>
          </div>
        </div>

        <div className="report-card !p-0 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <h3 className="text-xs font-black text-slate-700 uppercase">Journal des transactions détaillées</h3>
          </div>
          <table className="table-professional">
            <thead>
              <tr>
                <th>Heure</th>
                <th>Référence</th>
                <th>Articles</th>
                <th>Paiement</th>
                <th className="text-right">Montant</th>
              </tr>
            </thead>
            <tbody>
              {dailySales.map(sale => (
                <tr key={sale.id}>
                  <td className="font-medium">{new Date(sale.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="font-mono font-bold text-slate-400 text-[10px]">#{sale.id.slice(0, 8).toUpperCase()}</td>
                  <td>{sale.items.length} art. ({sale.items.map(i => i.name).join(', ').slice(0, 30)}...)</td>
                  <td>
                    <span className={`badge-print ${
                      sale.paymentMethod === 'cash' ? 'bg-amber-100 text-amber-700' :
                      ['mobile_money', 'mpesa', 'airtel'].includes(sale.paymentMethod) ? 'bg-blue-100 text-blue-700' :
                      'bg-indigo-100 text-indigo-700'
                    }`}>
                      {sale.paymentMethod.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="text-right font-black">{sale.total.toLocaleString()} {state.config.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 flex justify-between items-center text-[10px] text-slate-400 uppercase font-black">
          <div>Généré le {new Date().toLocaleString()} par AfriGestion Pro</div>
          <div className="text-right border-t border-slate-300 pt-4 w-64">
            <p className="text-slate-900 mb-8">Cachet et Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailySales;