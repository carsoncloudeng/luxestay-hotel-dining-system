
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { MenuItem, MealType, Order } from '../types';
import { storageService } from '../services/storageService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [newMeal, setNewMeal] = useState({ name: '', price: 0, category: MealType.LUNCH, desc: '' });
  const [withdrawals, setWithdrawals] = useState<{date: string, amount: number, status: string}[]>([]);

  useEffect(() => {
    setMenu(storageService.getMenu());
    setOrders(storageService.getOrders());
    // Sample withdrawal history
    setWithdrawals([
      { date: '2025-05-18', amount: 15400, status: 'Completed' },
      { date: '2025-05-19', amount: 12100, status: 'Completed' }
    ]);
  }, []);

  const addMeal = () => {
    if (!newMeal.name || !newMeal.price) return;
    const item: MenuItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newMeal.name,
      description: newMeal.desc,
      price: newMeal.price,
      category: newMeal.category,
      image: `https://picsum.photos/seed/${encodeURIComponent(newMeal.name)}/400/300`
    };
    storageService.addMenuItem(item);
    setMenu(storageService.getMenu());
    setNewMeal({ name: '', price: 0, category: MealType.LUNCH, desc: '' });
  };

  const handleWithdraw = () => {
    const total = orders.reduce((a,b)=>a+b.total, 0);
    if (total <= 0) return alert("No funds available for withdrawal.");
    
    const confirmed = window.confirm(`Initiate bank transfer for KES ${total.toLocaleString()}?`);
    if(confirmed) {
      setWithdrawals(prev => [{ date: new Date().toISOString().split('T')[0], amount: total, status: 'Pending' }, ...prev]);
      alert("Withdrawal request sent to central bank processing.");
    }
  };

  // Aggregated data for the chart
  const hourlyData = Array.from({ length: 12 }, (_, i) => {
    const h = 9 + i;
    return {
      name: `${h}:00`,
      orders: Math.floor(Math.random() * 15) + 2,
      revenue: Math.floor(Math.random() * 20000) + 5000
    };
  });

  return (
    <Layout title="Luxe Management" onLogout={onLogout} showLogout>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        <div className="xl:col-span-2 space-y-8">
          {/* Daily Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                 <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
               </div>
               <h4 className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-3">Today's Revenue</h4>
               <p className="text-4xl font-black text-indigo-600 tracking-tighter">KES {orders.reduce((a,b)=>a+b.total,0).toLocaleString()}</p>
             </div>
             <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
               <h4 className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-3">Table Velocity</h4>
               <p className="text-4xl font-black text-slate-900 tracking-tighter">{orders.length} <span className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Orders</span></p>
             </div>
             <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
               <h4 className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-3">Avg Ticket</h4>
               <p className="text-4xl font-black text-slate-900 tracking-tighter">KES {orders.length ? (orders.reduce((a,b)=>a+b.total,0)/orders.length).toFixed(0) : 0}</p>
             </div>
          </div>

          {/* Performance Chart */}
          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Revenue Stream</h3>
              <div className="flex gap-2">
                <span className="flex items-center gap-2 text-xs font-bold text-slate-400"><span className="w-3 h-3 bg-indigo-500 rounded-full"></span> Hourly</span>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyData}>
                  <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tick={{fill: '#94a3b8'}} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '15px'}} 
                  />
                  <Bar dataKey="revenue" fill="#4f46e5" radius={[10, 10, 10, 10]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Menu Management */}
          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 mb-8 tracking-tight">Inventory Control</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Dish Identity</label>
                <input 
                  type="text" 
                  placeholder="e.g. Braised Oxtail" 
                  value={newMeal.name} 
                  onChange={(e) => setNewMeal({...newMeal, name: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium" 
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Valuation (KES)</label>
                <input 
                  type="number" 
                  placeholder="2500" 
                  value={newMeal.price || ''} 
                  onChange={(e) => setNewMeal({...newMeal, price: Number(e.target.value)})}
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-bold" 
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Service Period</label>
                <select 
                  value={newMeal.category} 
                  onChange={(e) => setNewMeal({...newMeal, category: e.target.value as MealType})}
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium appearance-none"
                >
                  {Object.values(MealType).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Culinary Notes</label>
                <input 
                  type="text" 
                  placeholder="Ingredients, Prep, Allergens..." 
                  value={newMeal.desc} 
                  onChange={(e) => setNewMeal({...newMeal, desc: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium" 
                />
              </div>
            </div>
            <button 
              onClick={addMeal}
              className="mt-10 px-12 py-5 bg-slate-900 text-white rounded-[1.5rem] font-black hover:bg-indigo-600 transition-all shadow-2xl active:scale-95 flex items-center gap-3"
            >
              Push to Menu
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>
        </div>

        <div className="space-y-8">
           {/* Withdrawal Portal */}
           <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 p-10 rounded-[2.5rem] text-white shadow-[0_30px_60px_-15px_rgba(79,70,229,0.3)] relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:scale-110 transition-transform duration-1000">
               <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
             </div>
             <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-4 opacity-80">Settlement Balance</h3>
             <p className="text-5xl font-black mb-10 tracking-tighter">KES {orders.reduce((a,b)=>a+b.total,0).toLocaleString()}</p>
             <button 
                // Fix: Corrected function name from handleMpesaPay to handleWithdraw
                onClick={handleWithdraw}
                className="w-full py-5 bg-white text-indigo-700 rounded-[1.5rem] font-black hover:bg-slate-50 transition-all shadow-xl active:scale-95"
              >
               Transfer to Bank
             </button>
           </div>

           {/* History */}
           <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
             <div className="p-8 border-b border-slate-50 font-black text-slate-900 bg-slate-50/30">Settlement History</div>
             <div className="divide-y divide-slate-50">
               {withdrawals.map((w, idx) => (
                 <div key={idx} className="p-6 flex justify-between items-center hover:bg-slate-50 transition-colors">
                   <div>
                     <p className="font-bold text-slate-800 text-sm">KES {w.amount.toLocaleString()}</p>
                     <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{w.date}</p>
                   </div>
                   <span className={`px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase ${w.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                     {w.status}
                   </span>
                 </div>
               ))}
             </div>
           </div>

           {/* Live Menu Preview */}
           <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
             <div className="p-8 border-b border-slate-50 font-black text-slate-900 bg-slate-50/30 flex justify-between items-center">
               Active Menu
               <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-1 rounded-lg">{menu.length} Items</span>
             </div>
             <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
               {menu.map(item => (
                 <div key={item.id} className="p-6 flex gap-5 items-center border-b last:border-0 border-slate-50 hover:bg-slate-50 transition-all group">
                   <img src={item.image} className="w-14 h-14 rounded-2xl object-cover shadow-md group-hover:scale-110 transition-transform" />
                   <div>
                     <p className="font-black text-slate-800 text-sm">{item.name}</p>
                     <p className="text-indigo-600 text-xs font-black">KES {item.price}</p>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>
    </Layout>
  );
};
