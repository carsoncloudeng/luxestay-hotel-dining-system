
import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './Layout';
import { Order, OrderStatus } from '../types';
import { storageService } from '../services/storageService';

interface WaiterDashboardProps {
  onLogout: () => void;
}

export const WaiterDashboard: React.FC<WaiterDashboardProps> = ({ onLogout }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastOrderCount, setLastOrderCount] = useState(0);
  const [hasNewArrival, setHasNewArrival] = useState(false);

  const refreshOrders = useCallback(() => {
    const all = storageService.getOrders();
    // Only show orders that are PENDING or PREPARING (not yet delivered/paid/cancelled)
    const activeOrders = all.filter(o => 
      o.status !== OrderStatus.DELIVERED && 
      o.status !== OrderStatus.CANCELLED &&
      o.status !== OrderStatus.PAID
    );
    
    setOrders(activeOrders);

    // Trigger notification if order count increases
    if (activeOrders.length > lastOrderCount) {
      setHasNewArrival(true);
      setTimeout(() => setHasNewArrival(false), 5000);
    }
    setLastOrderCount(activeOrders.length);
  }, [lastOrderCount]);

  useEffect(() => {
    refreshOrders();
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'luxestay_orders') {
        refreshOrders();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(refreshOrders, 2000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [refreshOrders]);

  const handleStatusUpdate = (id: string, status: OrderStatus) => {
    storageService.updateOrderStatus(id, status);
    // Local update for immediate UI feedback
    setOrders(prev => {
      const updated = prev.map(o => o.id === id ? { ...o, status } : o);
      return updated.filter(o => 
        o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.CANCELLED
      );
    });
  };

  return (
    <Layout title="Waiter Station" onLogout={onLogout} showLogout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Active Service Queue</h2>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Live monitoring enabled • Auto-syncing</p>
          </div>
          
          <div className="flex items-center gap-3">
            {hasNewArrival && (
              <div className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black animate-bounce flex items-center gap-2 shadow-lg shadow-indigo-200">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                NEW ORDER RECEIVED
              </div>
            )}
            <span className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-black shadow-inner">
              {orders.length} Tables Waiting
            </span>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-20 text-center border border-dashed border-slate-200 animate-in fade-in duration-700">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">Queue is Clear</h3>
            <p className="text-slate-400 font-medium max-w-xs mx-auto">All tables have been served. New orders will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(order => (
              <div 
                key={order.id} 
                className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:border-indigo-100 transition-all duration-500 animate-in slide-in-from-bottom-4"
              >
                <div className="p-6 border-b border-slate-50 flex justify-between items-start bg-slate-50/30">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Table {order.tableId}</h3>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">#{order.id.slice(0, 4)}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <p className="text-[11px] font-black uppercase tracking-wider">{new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] shadow-sm transition-colors duration-300 ${
                    order.status === OrderStatus.PENDING 
                      ? 'bg-amber-100 text-amber-700 animate-pulse' 
                      : 'bg-blue-600 text-white'
                  }`}>
                    {order.status}
                  </span>
                </div>
                
                <div className="p-8 flex-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Ordered Items</p>
                  <ul className="space-y-4">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between items-center group/item">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-black text-slate-900 group-hover/item:bg-indigo-600 group-hover/item:text-white transition-colors">
                            {item.quantity}
                          </span>
                          <span className="text-sm font-bold text-slate-700">{item.name}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex flex-col gap-3">
                  {order.status === OrderStatus.PENDING && (
                    <button 
                      onClick={() => handleStatusUpdate(order.id, OrderStatus.PREPARING)}
                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-indigo-600 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                    >
                      Process Order
                    </button>
                  )}
                  <button 
                    onClick={() => handleStatusUpdate(order.id, OrderStatus.DELIVERED)}
                    className="w-full py-4 bg-green-600 text-white rounded-2xl font-black text-sm hover:bg-green-700 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    Mark as Delivered
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
