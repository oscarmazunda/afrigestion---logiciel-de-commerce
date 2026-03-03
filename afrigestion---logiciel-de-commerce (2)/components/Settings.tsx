
import React, { useState } from 'react';
import { AppState, BusinessConfig } from '../types';
import { Save, Info, Bell, Database, ShieldCheck } from 'lucide-react';

interface SettingsProps {
  state: AppState;
  onUpdateConfig: (config: BusinessConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ state, onUpdateConfig }) => {
  const [formData, setFormData] = useState<BusinessConfig>(state.config);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const clearAllData = () => {
    if (confirm("ATTENTION : Cela supprimera TOUTES vos données (Ventes, Stocks, Contacts). Cette action est irréversible. Continuer ?")) {
      localStorage.removeItem('afrigestion_db');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Paramètres Système</h2>
        <p className="text-slate-500 font-medium text-sm">Configurez l'identité de votre commerce et gérez l'infrastructure de données.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="card-professional overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Info size={20} />
            </div>
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-700">Identité de l'entreprise</h3>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nom du Commerce</label>
              <input 
                type="text" 
                className="input-professional"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Dévise Principale</label>
              <input 
                type="text" 
                placeholder="ex: CDF, FCFA"
                className="input-professional"
                value={formData.currency}
                onChange={e => setFormData({ ...formData, currency: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Dévise Secondaire</label>
              <input 
                type="text" 
                placeholder="ex: USD, EUR"
                className="input-professional"
                value={formData.secondaryCurrency}
                onChange={e => setFormData({ ...formData, secondaryCurrency: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Taux de Change (1 {formData.secondaryCurrency} = ? {formData.currency})</label>
              <input 
                type="number" 
                className="input-professional"
                value={formData.exchangeRate}
                onChange={e => setFormData({ ...formData, exchangeRate: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Contact Téléphonique</label>
              <input 
                type="text" 
                className="input-professional"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Adresse Géographique</label>
              <input 
                type="text" 
                className="input-professional"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">En-tête des Reçus (Marketing)</label>
              <textarea 
                className="input-professional h-24 resize-none"
                placeholder="Merci de votre visite ! À bientôt."
                value={formData.receiptHeader}
                onChange={e => setFormData({ ...formData, receiptHeader: e.target.value })}
              ></textarea>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-6 rounded-3xl shadow-sm">
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-full transition-all ${saved ? 'bg-emerald-500 text-white scale-110' : 'bg-emerald-100 text-emerald-600'}`}>
              <Bell size={20} />
            </div>
            <p className="text-sm font-bold text-emerald-800">
              {saved ? 'Modifications enregistrées avec succès !' : 'Pensez à sauvegarder vos changements.'}
            </p>
          </div>
          <button 
            type="submit"
            className="btn-primary px-10"
          >
            <Save size={18} /> Enregistrer
          </button>
        </div>
      </form>

      <div className="card-professional overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Database size={20} />
          </div>
          <h3 className="font-black text-xs uppercase tracking-widest text-slate-700">Maintenance & Sécurité des Données</h3>
        </div>
        <div className="p-8 space-y-8">
          <div className="flex items-center justify-between gap-6">
            <div>
              <h4 className="font-black text-slate-800 text-sm uppercase tracking-tight">Stockage Local Résilient</h4>
              <p className="text-sm text-slate-500 font-medium">Vos données sont chiffrées et stockées localement pour un accès instantané sans internet.</p>
            </div>
            <div className="bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">Opérationnel</div>
          </div>
          <div className="flex items-center justify-between gap-6 pt-6 border-t border-slate-50">
            <div>
              <h4 className="font-black text-red-600 text-sm uppercase tracking-tight">Réinitialisation Critique</h4>
              <p className="text-sm text-slate-400 font-medium">Suppression définitive de l'intégralité de la base de données locale.</p>
            </div>
            <button 
              onClick={clearAllData}
              className="px-6 py-2.5 border-2 border-red-100 text-red-600 rounded-xl hover:bg-red-600 hover:text-white hover:border-red-600 transition-all text-xs font-black uppercase tracking-widest"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </div>
      
      <div className="text-center py-12">
        <div className="flex items-center justify-center gap-3 text-slate-300 text-xs mb-3">
          <ShieldCheck size={16} />
          <span className="font-bold uppercase tracking-widest">AfriGestion Pro v1.2.4</span>
        </div>
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.3em] font-black">Propulsé par l'innovation technologique africaine</p>
      </div>
    </div>
  );
};

export default Settings;
