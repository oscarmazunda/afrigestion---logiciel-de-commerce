
import React, { useState } from 'react';
import { AppState, Contact, DebtPayment } from '../types';
import { Plus, Search, Phone, User as UserIcon, Building2, History, Wallet, CheckCircle2 } from 'lucide-react';

interface ContactsProps {
  state: AppState;
  onUpdate: (contacts: Contact[]) => void;
  onAddPayment: (payment: DebtPayment) => void;
}

const Contacts: React.FC<ContactsProps> = ({ state, onUpdate, onAddPayment }) => {
  const [activeTab, setActiveTab] = useState<'customer' | 'supplier'>('customer');
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<Contact | null>(null);
  const [showHistory, setShowHistory] = useState<Contact | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredContacts = state.contacts.filter(c => 
    c.type === activeTab && 
    (c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm))
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Répertoire Contacts</h2>
          <p className="text-slate-500 font-medium text-sm">Gérez vos relations clients et fournisseurs stratégiques.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          <Plus size={18} /> Ajouter {activeTab === 'customer' ? 'Client' : 'Fournisseur'}
        </button>
      </div>

      <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-sm">
        <button 
          onClick={() => setActiveTab('customer')}
          className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'customer' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Portefeuille Clients
        </button>
        <button 
          onClick={() => setActiveTab('supplier')}
          className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'supplier' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Base Fournisseurs
        </button>
      </div>

      <div className="relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" size={20} />
        <input 
          type="text" 
          placeholder={`Rechercher un ${activeTab === 'customer' ? 'client' : 'fournisseur'} par nom ou téléphone...`} 
          className="w-full pl-14 pr-6 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 font-bold text-sm transition-all bg-white"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContacts.map(contact => (
          <div key={contact.id} className="card-professional p-8 hover:border-emerald-200 transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-all duration-300">
                {activeTab === 'customer' ? <UserIcon size={28} /> : <Building2 size={28} />}
              </div>
              <div className="flex flex-col items-end gap-2">
                {contact.balance !== 0 && (
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${contact.balance > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {contact.balance > 0 ? 'Dette' : 'Crédit'}
                  </span>
                )}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => setShowHistory(contact)}
                    className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-900 hover:text-white transition-colors"
                    title="Historique"
                  >
                    <History size={14} />
                  </button>
                  {contact.balance > 0 && (
                    <button 
                      onClick={() => setShowPaymentModal(contact)}
                      className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-colors"
                      title="Encaisser Paiement"
                    >
                      <Wallet size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
            <h4 className="font-black text-xl text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors">{contact.name}</h4>
            <div className="flex items-center gap-3 text-slate-400 text-sm mb-8 font-medium">
              <Phone size={16} className="text-slate-300" />
              <span>{contact.phone}</span>
            </div>
            <div className="pt-6 border-t border-slate-50 flex justify-between items-center">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Balance Compte</span>
              <span className={`text-lg font-black ${contact.balance > 0 ? 'text-red-500' : contact.balance < 0 ? 'text-emerald-500' : 'text-slate-900'}`}>
                {Math.abs(contact.balance).toLocaleString()} <span className="text-xs font-normal text-slate-400">{state.config.currency}</span>
              </span>
            </div>
          </div>
        ))}
        {filteredContacts.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="max-w-xs mx-auto">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <Search size={32} />
              </div>
              <p className="text-slate-400 font-bold italic">Aucun contact trouvé dans cette catégorie.</p>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <ContactModal 
          type={activeTab}
          onClose={() => setShowModal(false)}
          onSave={(c) => { onUpdate([...state.contacts, { ...c, id: crypto.randomUUID() }]); setShowModal(false); }}
        />
      )}

      {showPaymentModal && (
        <PaymentModal 
          contact={showPaymentModal}
          currency={state.config.currency}
          onClose={() => setShowPaymentModal(null)}
          onSave={(p) => { onAddPayment(p); setShowPaymentModal(null); }}
        />
      )}

      {showHistory && (
        <HistoryModal 
          contact={showHistory}
          state={state}
          onClose={() => setShowHistory(null)}
        />
      )}
    </div>
  );
};

const PaymentModal: React.FC<{ contact: Contact; currency: string; onClose: () => void; onSave: (p: DebtPayment) => void }> = ({ contact, currency, onClose, onSave }) => {
  const [amount, setAmount] = useState(contact.balance);
  const [method, setMethod] = useState<'cash' | 'mobile_money' | 'card'>('cash');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold">Encaisser Paiement</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">&times;</button>
        </div>
        <div className="p-6 bg-slate-50 border-b border-slate-100">
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Dette de {contact.name}</p>
          <p className="text-2xl font-black text-red-500">{contact.balance.toLocaleString()} {currency}</p>
        </div>
        <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave({ id: crypto.randomUUID(), date: new Date().toISOString(), contactId: contact.id, amount, paymentMethod: method }); }}>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Montant à Encaisser ({currency})</label>
            <input 
              required
              type="number" 
              max={contact.balance}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-black text-lg"
              value={amount}
              onChange={e => setAmount(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Mode de Paiement</label>
            <select 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              value={method}
              onChange={e => setMethod(e.target.value as any)}
            >
              <option value="cash">Espèces</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="card">Carte Bancaire</option>
            </select>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50">Annuler</button>
            <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200">Confirmer</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const HistoryModal: React.FC<{ contact: Contact; state: AppState; onClose: () => void }> = ({ contact, state, onClose }) => {
  const sales = state.sales.filter(s => s.customerId === contact.id);
  const payments = state.debtPayments.filter(p => p.contactId === contact.id);
  
  const history = [
    ...sales.map(s => ({ type: 'sale', date: s.date, amount: s.total, method: s.paymentMethod, id: s.id })),
    ...payments.map(p => ({ type: 'payment', date: p.date, amount: p.amount, method: p.paymentMethod, id: p.id }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-black text-slate-900">Historique : {contact.name}</h3>
            <p className="text-slate-500 font-medium text-sm">Suivi des transactions et règlements.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {history.length === 0 ? (
            <div className="text-center py-20 text-slate-300 italic">Aucune transaction enregistrée.</div>
          ) : (
            <div className="space-y-4">
              {history.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.type === 'sale' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                      {item.type === 'sale' ? <Plus size={18} /> : <CheckCircle2 size={18} />}
                    </div>
                    <div>
                      <p className="font-black text-slate-800 text-sm">{item.type === 'sale' ? 'Vente à Crédit' : 'Paiement Dette'}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.date).toLocaleString('fr-FR')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black text-lg ${item.type === 'sale' ? 'text-red-500' : 'text-emerald-500'}`}>
                      {item.type === 'sale' ? '+' : '-'}{item.amount.toLocaleString()} <span className="text-xs font-normal opacity-50">{state.config.currency}</span>
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.method.replace('_', ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ContactModal: React.FC<{ type: 'customer' | 'supplier'; onClose: () => void; onSave: (c: Contact) => void }> = ({ type, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    type,
    balance: 0
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold">Ajouter {type === 'customer' ? 'un Client' : 'un Fournisseur'}</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">&times;</button>
        </div>
        <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData as Contact); }}>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nom complet / Entreprise</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Téléphone</label>
            <input 
              required
              type="tel" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Solde Initial (Optionnel)</label>
            <input 
              type="number" 
              placeholder="0"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.balance}
              onChange={e => setFormData({ ...formData, balance: Number(e.target.value) })}
            />
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50">Annuler</button>
            <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200">Enregistrer</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Contacts;
