
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { Order, OrderStatus } from '../types';
import { storageService } from '../services/storageService';

interface CashierDashboardProps {
  onLogout: () => void;
}

export const CashierDashboard: React.FC<CashierDashboardProps> = ({ onLogout }) => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const fetch = () => {
      setOrders(storageService.getOrders());
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, []);

  const totalCollected = orders.filter(o => o.paid).reduce((acc, curr) => acc + curr.total, 0);

  return (
    <Layout title="Cashier Control" onLogout={onLogout} showLogout>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm mb-1">Total Collected</p>
          <p className="text-2xl font-bold text-indigo-600">KES {totalCollected.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm mb-1">Orders Today</p>
          <p className="text-2xl font-bold text-slate-800">{orders.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-800">Transaction History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-xs uppercase tracking-widest border-b border-slate-50">
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Table</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {orders.map(order => (
                <tr key={order.id} className="text-sm hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{order.id}</td>
                  <td className="px-6 py-4 font-medium">T{order.tableId}</td>
                  <td className="px-6 py-4 text-slate-500">{order.customerPhone || 'N/A'}</td>
                  <td className="px-6 py-4 font-bold">KES {order.total}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${order.paid ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {order.paid ? 'PAID' : 'UNPAID'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-indigo-600 hover:underline font-medium">Print Receipt</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
