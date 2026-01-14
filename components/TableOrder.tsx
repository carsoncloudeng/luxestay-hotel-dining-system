
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './Layout';
import { MenuItem, OrderStatus, Order, MealType } from '../types';
import { storageService } from '../services/storageService';
import { geminiService } from '../services/geminiService';

interface TableOrderProps {
  tableId: number;
  onBack: () => void;
}

export const TableOrder: React.FC<TableOrderProps> = ({ tableId, onBack }) => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<MealType>(MealType.LUNCH);
  const [cart, setCart] = useState<{item: MenuItem, qty: number}[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'IDLE' | 'AUTHORIZING' | 'SENDING_STK' | 'WAITING_PIN' | 'VERIFYING'>('IDLE');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [conciergeMsg, setConciergeMsg] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [countdown, setCountdown] = useState(8);

  useEffect(() => {
    setMenu(storageService.getMenu());
    window.scrollTo(0, 0);
  }, []);

  const filteredMenu = useMemo(() => {
    return menu.filter(item => item.category === activeCategory);
  }, [menu, activeCategory]);

  useEffect(() => {
    let timer: number;
    if (confirmedOrder && countdown > 0) {
      timer = window.setInterval(() => setCountdown(prev => prev - 1), 1000);
    } else if (confirmedOrder && countdown === 0) {
      setConfirmedOrder(null);
      setShowPayment(false);
      setPaymentStep('IDLE');
    }
    return () => clearInterval(timer);
  }, [confirmedOrder, countdown]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(p => p.item.id === item.id);
      if (existing) return prev.map(p => p.item.id === item.id ? { ...p, qty: p.qty + 1 } : p);
      return [...prev, { item, qty: 1 }];
    });
  };

  const removeFromCart = (itemId: string) => setCart(prev => prev.filter(p => p.item.id !== itemId));

  const total = cart.reduce((acc, curr) => acc + (curr.item.price * curr.qty), 0);

  const handleMpesaPay = async () => {
    if (!phone || phone.length < 10) return alert('Please enter a valid M-Pesa number');
    setIsProcessing(true);
    setPaymentStep('AUTHORIZING');
    setTimeout(() => {
      setPaymentStep('SENDING_STK');
      setTimeout(() => {
        setIsProcessing(false);
        setPaymentStep('WAITING_PIN');
      }, 1000);
    }, 800);
  };

  const finalizeOrder = () => {
    if (pin.length < 4) return;
    setIsProcessing(true);
    setPaymentStep('VERIFYING');
    setTimeout(() => {
      const order: Order = {
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        tableId,
        items: cart.map(c => ({ menuItemId: c.item.id, quantity: c.qty, name: c.item.name, price: c.item.price })),
        status: OrderStatus.PENDING,
        timestamp: Date.now(),
        customerPhone: phone,
        total,
        paid: true
      };
      storageService.saveOrder(order);
      setIsProcessing(false);
      setConfirmedOrder(order);
      setCart([]);
      setPhone('');
      setPin('');
      setCountdown(8);
    }, 1500);
  };

  const askAi = async () => {
    if (!conciergeMsg) return;
    const msg = conciergeMsg;
    setConciergeMsg('');
    setAiResponse('Thinking...');
    const resp = await geminiService.askConcierge(msg, menu);
    setAiResponse(resp);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* High-end Header */}
      <header className="bg-white/80 backdrop-blur-2xl sticky top-0 z-[60] border-b border-slate-100 px-6 py-6 flex justify-between items-center">
        <button onClick={onBack} className="w-12 h-12 flex items-center justify-center bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
          <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <div className="text-center">
          <h1 className="text-xl font-black text-slate-900 tracking-tighter mb-0.5">Table {tableId}</h1>
          <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">Luxe Dining Experience</p>
        </div>
        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
           <span className="text-indigo-600 font-black text-xs">{cart.reduce((a,c)=>a+c.qty,0)}</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-12">
        {/* Category Tabs */}
        <div className="flex gap-3 overflow-x-auto pb-8 no-scrollbar justify-center">
          {Object.values(MealType).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-8 py-4 rounded-2xl font-black text-sm transition-all duration-300 whitespace-nowrap ${
                activeCategory === cat 
                  ? 'bg-slate-900 text-white shadow-2xl shadow-slate-200 translate-y-[-2px]' 
                  : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Menu Grid */}
          <div className="lg:col-span-8 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredMenu.length > 0 ? filteredMenu.map(item => (
                <div key={item.id} className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col group transition-all duration-500 hover:shadow-2xl hover:border-indigo-50">
                  <div className="h-64 overflow-hidden relative">
                    <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s]" />
                    <div className="absolute top-4 right-4 px-4 py-2 bg-white/90 backdrop-blur-md rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 shadow-lg">
                      {item.category}
                    </div>
                  </div>
                  <div className="p-10 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 leading-tight mb-3">{item.name}</h3>
                      <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8">{item.description}</p>
                    </div>
                    <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                      <span className="text-2xl font-black text-indigo-600">KES {item.price}</span>
                      <button onClick={() => addToCart(item)} className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-indigo-600 transition-all active:scale-95 shadow-xl shadow-slate-200">
                        Add to Order
                      </button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                  <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No {activeCategory} meals currently listed</p>
                </div>
              )}
            </div>

            {/* AI Concierge */}
            <div className="bg-indigo-950 text-white rounded-[3.5rem] p-12 shadow-3xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full translate-x-1/2 translate-y-[-1/2]"></div>
               <div className="relative z-10">
                 <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                       <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                    </div>
                    <h4 className="text-2xl font-black tracking-tight">Luxe Virtual Butler</h4>
                 </div>
                 <p className="text-indigo-200/60 text-sm mb-10 max-w-md font-medium">Inquisitive about our ingredients? Or need a perfect wine pairing? Our butler is at your service.</p>
                 <div className="flex gap-3">
                    <input type="text" value={conciergeMsg} onChange={(e) => setConciergeMsg(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askAi()} placeholder="Type your request here..." className="flex-1 bg-white/5 border border-white/10 rounded-[1.5rem] px-8 py-5 text-sm focus:outline-none focus:bg-white/10 transition-all" />
                    <button onClick={askAi} className="px-10 py-5 bg-white text-indigo-900 rounded-[1.5rem] font-black text-sm hover:scale-105 transition-transform active:scale-95">Consult</button>
                 </div>
                 {aiResponse && <div className="mt-8 p-8 bg-white/5 border border-white/10 rounded-[2.5rem] text-sm leading-relaxed text-indigo-100 font-medium animate-in slide-in-from-top-4">{aiResponse}</div>}
               </div>
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-2xl sticky top-28">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Summary</h2>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-xl">Pending Confirmation</span>
              </div>
              
              <div className="space-y-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.length === 0 ? (
                  <div className="text-center py-20">
                     <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                     </div>
                     <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Basket Empty</p>
                  </div>
                ) : cart.map(c => (
                  <div key={c.item.id} className="flex justify-between items-center group">
                    <div className="flex gap-4 items-center">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-black">{c.qty}</div>
                      <div>
                        <p className="text-sm font-black text-slate-800 leading-none mb-1">{c.item.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">KES {c.item.price}</p>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(c.item.id)} className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-10 mt-10">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Grand Total</span>
                  <span className="text-3xl font-black text-slate-900">KES {total.toLocaleString()}</span>
                </div>
                <button 
                  onClick={() => setShowPayment(true)} 
                  disabled={cart.length === 0} 
                  className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl hover:bg-indigo-600 transition-all shadow-2xl shadow-indigo-100 active:scale-[0.98] disabled:opacity-20 flex items-center justify-center gap-3"
                >
                  Confirm & Pay
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Payment Modal Refined */}
      {showPayment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-md rounded-[3.5rem] overflow-hidden shadow-3xl animate-in zoom-in-95 duration-500">
            {confirmedOrder ? (
              <div className="p-12 text-center">
                <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-2">Order Finalized</h3>
                <p className="text-slate-400 font-medium mb-10 leading-relaxed">Your payment was successful. The kitchen has been notified of your selection.</p>
                <div className="bg-slate-50 rounded-[2.5rem] p-8 text-sm font-bold text-slate-600 mb-8 space-y-3">
                  <div className="flex justify-between"><span>Reference:</span><span className="text-indigo-600 font-black">#{confirmedOrder.id}</span></div>
                  <div className="flex justify-between"><span>Estimated Arrival:</span><span className="text-slate-900">15-20 mins</span></div>
                </div>
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] animate-pulse">Auto-closing in {countdown}s</p>
              </div>
            ) : (
              <div>
                <div className="bg-green-600 p-12 text-center text-white relative">
                  <button onClick={() => setShowPayment(false)} className="absolute top-8 left-8 p-2 hover:bg-white/20 rounded-full transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                  <div className="text-5xl font-black uppercase tracking-tighter leading-none mb-2">M-Pesa</div>
                  <div className="text-[10px] font-black uppercase tracking-[0.4em] opacity-70">Secured Checkout</div>
                </div>
                <div className="p-12">
                  {paymentStep !== 'WAITING_PIN' && paymentStep !== 'VERIFYING' ? (
                    <div className="space-y-10">
                      <div className="text-center">
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Transaction Total</p>
                        <p className="text-5xl font-black text-slate-900 tracking-tighter">KES {total.toLocaleString()}</p>
                      </div>
                      <div className="space-y-3 text-left">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Phone Number</label>
                        <input type="tel" placeholder="07XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full text-center text-2xl font-black py-6 bg-slate-50 border-2 border-transparent focus:border-green-600 rounded-[2rem] outline-none transition-all" />
                      </div>
                      <button onClick={handleMpesaPay} disabled={isProcessing} className="w-full py-6 bg-green-600 text-white rounded-[2rem] font-black text-xl hover:bg-green-700 active:scale-95 shadow-2xl shadow-green-100 disabled:opacity-50 flex items-center justify-center gap-3">
                        {isProcessing ? 'Connecting...' : 'Initialize Payment'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-10 animate-in slide-in-from-bottom-10 duration-700">
                      <div className="text-center">
                        <div className="w-20 h-20 bg-green-50 text-green-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8"><svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg></div>
                        <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Security Prompt</h3>
                        <p className="text-sm text-slate-400 font-medium leading-relaxed">A payment request has been sent. Please input your M-Pesa PIN to complete.</p>
                      </div>
                      <div className="flex justify-center gap-3">
                        {[0,1,2,3].map(i => <div key={i} className={`w-14 h-20 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 ${pin.length > i ? 'border-green-600 bg-green-50 shadow-lg' : 'border-slate-100'}`}>{pin.length > i && <div className="w-4 h-4 bg-slate-900 rounded-full" />}</div>)}
                        <input type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g,''))} autoFocus className="absolute opacity-0" />
                      </div>
                      <button onClick={finalizeOrder} disabled={pin.length < 4 || isProcessing} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl hover:bg-black active:scale-95 shadow-2xl disabled:opacity-50 transition-all">
                        {paymentStep === 'VERIFYING' ? 'Verifying...' : 'Finalize Payment'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
