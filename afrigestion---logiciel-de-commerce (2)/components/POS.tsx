
import React, { useState, useMemo } from 'react';
import { AppState, Product, SaleItem, Sale } from '../types';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Printer, 
  CheckCircle2, 
  Hash, 
  Smartphone, 
  Wallet, 
  CreditCard,
  AlertTriangle
} from 'lucide-react';

interface POSProps {
  state: AppState;
  onSale: (sale: Sale) => void;
}

const POS: React.FC<POSProps> = ({ state, onSale }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('cash');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [activeCurrency, setActiveCurrency] = useState(state.config.currency);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [amountPaid, setAmountPaid] = useState<number | null>(null);

  const exchangeRate = state.config.exchangeRate;
  const isSecondary = activeCurrency === state.config.secondaryCurrency;

  const convertToActive = (amount: number) => {
    if (isSecondary) return amount / exchangeRate;
    return amount;
  };

  const convertToPrimary = (amount: number) => {
    if (isSecondary) return amount * exchangeRate;
    return amount;
  };

  const filteredProducts = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return state.products.slice(0, 12);
    return state.products.filter(p => 
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      (p.reference && p.reference.toLowerCase().includes(term))
    );
  }, [state.products, searchTerm]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert("Ce produit est en rupture de stock !");
      return;
    }
    
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Pas assez de stock disponible.");
          return prev;
        }
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
            : item
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        quantity: 1,
        price: product.salePrice,
        total: product.salePrice
      }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        const product = state.products.find(p => p.id === productId);
        if (delta > 0 && product && newQty > product.stock) {
          alert("Pas assez de stock disponible.");
          return item;
        }
        return { ...item, quantity: newQty, total: newQty * item.price };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);
  const displayTotal = convertToActive(cartTotal);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'credit' && !selectedCustomerId) {
      alert("Veuillez sélectionner un client pour une vente à crédit.");
      return;
    }

    const finalAmountPaid = amountPaid !== null ? convertToPrimary(amountPaid) : (paymentMethod === 'credit' ? 0 : cartTotal);

    const newSale: Sale = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      items: [...cart],
      total: cartTotal,
      paymentMethod,
      paymentStatus: finalAmountPaid >= cartTotal ? 'paid' : (finalAmountPaid > 0 ? 'partial' : 'unpaid'),
      amountPaid: finalAmountPaid,
      customerId: selectedCustomerId || undefined,
      userId: state.user?.id || 'unknown',
      currency: activeCurrency,
      exchangeRate: exchangeRate
    };

    onSale(newSale);
    setLastSale(newSale);
    setCart([]);
    setAmountPaid(null);
    setSelectedCustomerId('');
    setShowReceipt(true);
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col gap-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center no-print">
        <div className="flex items-center gap-6">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Terminal de Vente</h2>
            <p className="text-slate-500 font-medium text-sm">Session active pour <span className="text-emerald-600 font-bold">{state.user?.username}</span></p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button 
              onClick={() => setActiveCurrency(state.config.currency)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${activeCurrency === state.config.currency ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
            >
              {state.config.currency}
            </button>
            <button 
              onClick={() => setActiveCurrency(state.config.secondaryCurrency)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${activeCurrency === state.config.secondaryCurrency ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
            >
              {state.config.secondaryCurrency}
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Taux de change</p>
            <p className="text-sm font-black text-slate-700">1 {state.config.secondaryCurrency} = {exchangeRate.toLocaleString()} {state.config.currency}</p>
          </div>
          <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 border border-emerald-100">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            Système Prêt
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden">
        {/* Catalog Search Area */}
        <div className="lg:col-span-8 flex flex-col gap-6 no-print overflow-hidden">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={24} />
            <input 
              type="text" 
              placeholder="Rechercher un produit (Nom, Catégorie, Réf)..." 
              className="w-full pl-14 pr-6 py-5 rounded-3xl border border-slate-200 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none shadow-sm text-xl font-bold placeholder:text-slate-300 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-8">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className={`p-5 bg-white border border-slate-200 rounded-3xl text-left hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-900/5 transition-all active:scale-95 flex flex-col justify-between h-48 group relative overflow-hidden ${product.stock <= 0 ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
                >
                  <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={20} className="text-emerald-500" />
                  </div>
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover:text-emerald-600 transition-colors">{product.category}</span>
                      {product.reference && (
                        <span className="text-[9px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 flex items-center gap-1">
                          <Hash size={8} /> {product.reference}
                        </span>
                      )}
                    </div>
                    <h4 className="font-black text-slate-800 line-clamp-2 leading-tight text-sm group-hover:text-slate-900">{product.name}</h4>
                  </div>
                  <div className="mt-auto">
                    <p className="text-xl font-black text-emerald-600 leading-none mb-2">
                      {convertToActive(product.salePrice).toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-[10px] font-normal text-slate-400">{activeCurrency}</span>
                    </p>
                    <div className="flex items-center justify-between">
                       <p className={`text-[9px] font-black uppercase tracking-wider ${product.stock <= product.minStock ? 'text-red-500' : 'text-slate-400'}`}>
                        Stock: {product.stock} {product.unit}
                      </p>
                      {product.stock <= product.minStock && product.stock > 0 && (
                        <AlertTriangle size={12} className="text-amber-500" />
                      )}
                    </div>
                  </div>
                </button>
              ))}

              {filteredProducts.length === 0 && (
                <div className="col-span-full py-32 text-center text-slate-300">
                  <ShoppingCart size={64} className="mx-auto mb-4 opacity-10" />
                  <p className="font-black uppercase tracking-widest text-sm">Aucun produit trouvé</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cart View */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden no-print">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-black text-slate-800 flex items-center gap-3 uppercase tracking-widest text-xs">
              <ShoppingCart size={18} className="text-slate-400" />
              Panier Client
            </h3>
            <span className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
              {cart.length} Articles
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-20">
                <ShoppingCart size={48} className="mb-4" />
                <p className="text-xs font-black uppercase tracking-widest">Le panier est vide</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.productId} className="flex gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-slate-800 text-sm leading-tight mb-1 truncate">{item.name}</p>
                    <div className="flex items-center gap-2">
                       <p className="text-xs text-emerald-600 font-black">{convertToActive(item.price).toLocaleString(undefined, { maximumFractionDigits: 2 })} {activeCurrency}</p>
                       <span className="text-[10px] text-slate-300 font-bold">x {item.quantity}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center bg-slate-100 rounded-2xl p-1 border border-slate-200">
                      <button onClick={() => updateQuantity(item.productId, -1)} className="p-1.5 hover:text-emerald-600 transition-colors"><Minus size={14} /></button>
                      <span className="w-10 text-center text-sm font-black text-slate-700">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, 1)} className="p-1.5 hover:text-emerald-600 transition-colors"><Plus size={14} /></button>
                    </div>
                    <button onClick={() => removeFromCart(item.productId)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-8 bg-slate-900 text-white">
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total à payer</span>
                <span className="text-4xl font-black text-emerald-400">{displayTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-sm font-normal text-emerald-400/60">{activeCurrency}</span></span>
              </div>
              
              {paymentMethod === 'credit' && (
                <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sélectionner Client</label>
                    <select 
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-emerald-500 transition-colors"
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                    >
                      <option value="" className="bg-slate-900">Choisir un client...</option>
                      {state.contacts.filter(c => c.type === 'customer').map(c => (
                        <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Acompte Versé ({activeCurrency})</label>
                    <input 
                      type="number"
                      placeholder="0.00"
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-emerald-500 transition-colors"
                      value={amountPaid === null ? '' : amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value === '' ? null : Number(e.target.value))}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-5 gap-2 mb-6">
              {[
                { id: 'cash', label: 'ESPÈCES', icon: Wallet },
                { id: 'mpesa', label: 'M-PESA', icon: Smartphone },
                { id: 'airtel', label: 'AIRTEL', icon: Smartphone },
                { id: 'card', label: 'CARTE', icon: CreditCard },
                { id: 'credit', label: 'CRÉDIT', icon: AlertTriangle }
              ].map(method => (
                <button 
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={`flex flex-col items-center gap-2 py-3 rounded-2xl border-2 transition-all ${paymentMethod === method.id ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                >
                  <method.icon size={18} />
                  <span className="text-[8px] font-black tracking-widest">{method.label}</span>
                </button>
              ))}
            </div>

            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 font-black text-lg uppercase tracking-widest transition-all ${
                cart.length > 0 
                  ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 hover:bg-emerald-400 active:scale-95' 
                  : 'bg-white/5 text-white/20 cursor-not-allowed'
              }`}
            >
              Valider la Vente <CheckCircle2 size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* SUCCESS OVERLAY */}
      {showReceipt && lastSale && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 text-center border-b border-slate-100">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-2xl font-bold">Vente réussie !</h3>
              <p className="text-slate-500">Choisissez le format d'exportation.</p>
            </div>
            
            <div className="p-8 space-y-4">
              <button 
                onClick={() => window.print()}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800"
              >
                <Printer size={20} /> Imprimer Facture A4 / PDF
              </button>
              
              <button 
                onClick={() => setShowReceipt(false)}
                className="w-full py-4 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50"
              >
                Nouvelle Vente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROFESSIONAL A4 INVOICE FOR PRINTING */}
      {lastSale && (
        <div className="print-only">
          <div className="report-header">
             <div>
                <h1 className="text-4xl font-black text-emerald-600 uppercase mb-1">{state.config.name}</h1>
                <p className="text-slate-500 text-sm font-medium">{state.config.address} • {state.config.phone}</p>
             </div>
             <div className="text-right">
                <div className="bg-slate-900 text-white px-4 py-2 rounded-lg font-black text-sm uppercase mb-1">FACTURE OFFICIELLE</div>
                <p className="text-xs font-bold text-slate-400">#INV-{lastSale.id.slice(0, 8).toUpperCase()}</p>
                <p className="text-xs text-slate-400">{new Date(lastSale.date).toLocaleString('fr-FR')}</p>
             </div>
          </div>

          <div className="report-card !p-0 overflow-hidden mb-8">
            <table className="table-professional">
              <thead>
                <tr>
                  <th className="!bg-slate-800">Description</th>
                  <th className="!bg-slate-800 text-center">Qté</th>
                  <th className="!bg-slate-800 text-right">Prix Unitaire</th>
                  <th className="!bg-slate-800 text-right">Montant</th>
                </tr>
              </thead>
              <tbody>
                {lastSale.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-bold">{item.name}</td>
                    <td className="text-center font-medium">{item.quantity}</td>
                    <td className="text-right">{item.price.toLocaleString()}</td>
                    <td className="text-right font-black">{(isSecondary ? item.total / lastSale.exchangeRate : item.total).toLocaleString(undefined, { maximumFractionDigits: 2 })} {lastSale.currency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between">
            <div className="text-xs text-slate-400 max-w-sm italic">
               <h4 className="font-bold text-slate-700 not-italic uppercase mb-2">Conditions :</h4>
               <p>{state.config.receiptHeader}</p>
               <p className="mt-4">Mode de paiement : <span className="font-bold uppercase text-slate-900">
                 {lastSale.paymentMethod === 'mpesa' ? 'M-PESA' : lastSale.paymentMethod === 'airtel' ? 'AIRTEL MONEY' : lastSale.paymentMethod.replace('_', ' ')}
               </span></p>
               {lastSale.paymentMethod === 'credit' && (
                 <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200 not-italic">
                   <p className="text-slate-600 font-bold">Détails Crédit :</p>
                   <p className="flex justify-between"><span>Acompte :</span> <span className="font-black text-slate-900">{(lastSale.amountPaid / (lastSale.currency === state.config.secondaryCurrency ? lastSale.exchangeRate : 1)).toLocaleString()} {lastSale.currency}</span></p>
                   <p className="flex justify-between text-red-600"><span>Reste à payer :</span> <span className="font-black">{( (lastSale.total - lastSale.amountPaid) / (lastSale.currency === state.config.secondaryCurrency ? lastSale.exchangeRate : 1)).toLocaleString()} {lastSale.currency}</span></p>
                 </div>
               )}
            </div>
            <div className="invoice-total-box">
               <p className="text-[10px] font-black uppercase text-white/70 mb-1">Total Facturé</p>
               <p className="text-3xl font-black">{(lastSale.total / (lastSale.currency === state.config.secondaryCurrency ? lastSale.exchangeRate : 1)).toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="text-sm font-normal">{lastSale.currency}</span></p>
               {lastSale.currency === state.config.secondaryCurrency && (
                 <p className="text-[10px] text-white/50 mt-2">Soit {lastSale.total.toLocaleString()} {state.config.currency}</p>
               )}
            </div>
          </div>

          <div className="mt-32 flex justify-between items-center text-[10px] text-slate-400 uppercase font-black">
             <div>Généré via AfriGestion Pro • Logiciel de Gestion Offline</div>
             <div className="text-center border-t border-slate-300 pt-2 w-64 text-slate-900">Cachet Commercial</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
