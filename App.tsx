
import React, { useState, useEffect } from 'react';
import { Role, User } from './types';
import { AUTH_CONFIG } from './constants';
import { TableOrder } from './components/TableOrder';
import { WaiterDashboard } from './components/WaiterDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { CashierDashboard } from './components/CashierDashboard';
import { Login } from './components/Login';
import { QRScanner } from './components/QRScanner';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('luxestay_auth');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentRoute, setCurrentRoute] = useState<string>(window.location.hash || '#/');
  const [isScanning, setIsScanning] = useState(false);
  const [quickTableId, setQuickTableId] = useState('');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash);
      if (!window.location.hash.includes('scan')) setIsScanning(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (hash: string) => {
    window.location.hash = hash;
  };

  const handleLogin = (email: string, pass: string): boolean => {
    let matchedRole: Role | null = null;

    if (email === AUTH_CONFIG.WAITER.email && pass === AUTH_CONFIG.WAITER.password) {
      matchedRole = Role.WAITER;
    } else if (email === AUTH_CONFIG.CASHIER.email && pass === AUTH_CONFIG.CASHIER.password) {
      matchedRole = Role.CASHIER;
    } else if (email === AUTH_CONFIG.ADMIN.email && pass === AUTH_CONFIG.ADMIN.password) {
      matchedRole = Role.ADMIN;
    }

    if (matchedRole) {
      const newUser = { email, role: matchedRole };
      setUser(newUser);
      localStorage.setItem('luxestay_auth', JSON.stringify(newUser));
      navigate('#/'); 
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('luxestay_auth');
    navigate('#/');
  };

  const handleQuickOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(quickTableId);
    if (!isNaN(id) && id > 0 && id <= 50) {
      navigate(`#/table/${id}`);
    } else {
      alert("Please specify a valid table (1-50)");
    }
  };

  // Auth Routing
  if (user) {
    switch (user.role) {
      case Role.WAITER: return <WaiterDashboard onLogout={logout} />;
      case Role.CASHIER: return <CashierDashboard onLogout={logout} />;
      case Role.ADMIN: return <AdminDashboard onLogout={logout} />;
    }
  }

  // Client Routing
  if (currentRoute.startsWith('#/table/')) {
    const tableId = parseInt(currentRoute.split('/').pop() || '50');
    return <TableOrder tableId={tableId} onBack={() => navigate('#/')} />;
  }

  // Scanner UI
  if (isScanning) {
    return <QRScanner onScan={(id) => {
      setIsScanning(false);
      navigate(`#/table/${id}`);
    }} onCancel={() => setIsScanning(false)} />;
  }

  // Staff Login Page
  if (currentRoute === '#/login') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
        <div className="max-w-md w-full bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 shadow-2xl relative z-10 animate-in fade-in duration-500">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20">
              <span className="text-white text-3xl font-black">L</span>
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight">Staff Entrance</h2>
            <p className="text-slate-500 text-sm mt-2 font-medium">Verify credentials for secure access</p>
          </div>
          <Login onLogin={handleLogin} onCancel={() => navigate('#/')} />
        </div>
      </div>
    );
  }

  // Dual-Section Main Screen (Guest vs Staff)
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Dynamic background layers */}
      <div className="absolute top-[-15%] right-[-10%] w-[70%] h-[70%] bg-indigo-600/10 blur-[150px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-15%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[150px] rounded-full"></div>

      <div className="w-full max-w-5xl z-10 flex flex-col gap-8 md:gap-12 animate-in fade-in zoom-in-95 duration-1000">
        <div className="text-center mb-4">
           <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-3xl shadow-indigo-600/30">
              <span className="text-white text-4xl font-black">L</span>
           </div>
           <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter mb-2">LuxeStay</h1>
           <p className="text-slate-500 text-sm md:text-base font-medium tracking-widest uppercase">Bespoke Hospitality</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* SECTION 1: GUEST PORTAL (Place Order) */}
          <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3.5rem] p-10 md:p-14 shadow-2xl transition-all hover:bg-white/[0.07] group relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
             </div>
             
             <div className="relative z-10">
               <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-600/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Guest Portal</span>
               <h2 className="text-4xl font-black text-white mb-4 tracking-tight">Order Now</h2>
               <p className="text-slate-400 text-sm mb-10 leading-relaxed font-medium">Scan your table QR code or enter your table number to begin your dining experience.</p>
               
               <form onSubmit={handleQuickOrder} className="space-y-4">
                  <div className="relative">
                    <input 
                      type="number" 
                      min="1" 
                      max="50"
                      value={quickTableId}
                      onChange={(e) => setQuickTableId(e.target.value)}
                      placeholder="TABLE NO." 
                      className="w-full bg-black/40 border border-white/10 text-white rounded-[1.5rem] px-8 py-5 text-center text-2xl font-black focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-800 placeholder:text-xs tracking-widest"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full py-5 bg-white text-indigo-950 rounded-[1.5rem] font-black text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-white/5">
                    Explore Menu
                  </button>
               </form>

               <div className="mt-6 flex items-center gap-4">
                  <div className="h-px flex-1 bg-white/10"></div>
                  <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">or</span>
                  <div className="h-px flex-1 bg-white/10"></div>
               </div>

               <button 
                 onClick={() => setIsScanning(true)}
                 className="w-full mt-6 py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black flex items-center justify-center gap-3 hover:bg-indigo-500 transition-all active:scale-95"
               >
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                 Scan Table QR
               </button>
             </div>
          </div>

          {/* SECTION 2: STAFF PORTAL (Manage) */}
          <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] p-10 md:p-14 flex flex-col justify-center items-start group hover:bg-white/[0.04] transition-all">
             <span className="inline-block px-4 py-1.5 rounded-full bg-slate-800 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Operations</span>
             <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Staff Entrance</h2>
             <p className="text-slate-500 text-sm mb-12 leading-relaxed font-medium">Access point for waiters, kitchen staff, and management personnel.</p>
             
             <button 
               onClick={() => navigate('#/login')}
               className="group flex items-center gap-4 text-white hover:text-indigo-400 transition-all"
             >
                <div className="w-16 h-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center group-hover:bg-indigo-600/20 group-hover:scale-110 transition-all">
                   <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                </div>
                <div className="text-left">
                   <p className="font-black text-xl leading-none mb-1">Login to System</p>
                   <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Authorized Access Only</p>
                </div>
             </button>

             <div className="mt-14 space-y-4">
                <div className="flex items-center gap-3 text-slate-700">
                   <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                   <p className="text-xs font-bold uppercase tracking-widest">Waiter Dashboard</p>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                   <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                   <p className="text-xs font-bold uppercase tracking-widest">Cashier Portal</p>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                   <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                   <p className="text-xs font-bold uppercase tracking-widest">Management Suite</p>
                </div>
             </div>
          </div>
        </div>
      </div>
      
      {/* Branding Footer */}
      <div className="absolute bottom-10 left-0 right-0 pointer-events-none opacity-10">
         <p className="text-white font-black text-xs text-center tracking-[1em] uppercase">Private & Confidential • LuxeStay Hospitality Group</p>
      </div>
    </div>
  );
};

export default App;
