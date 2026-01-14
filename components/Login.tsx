
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (email: string, pass: string) => boolean; // Returns true if success
  onCancel: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    // Slight delay for premium feel
    setTimeout(() => {
      const success = onLogin(email, password);
      if (!success) {
        setError('Invalid credentials. Please try again.');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 text-left">
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl animate-shake">
          <p className="text-red-400 text-xs font-black uppercase tracking-widest text-center">
            {error}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Identity / Email</label>
        <input 
          type="text" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-800"
          placeholder="e.g. admin@waiters.com"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Access Pin / Password</label>
        <input 
          type="password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-800"
          placeholder="••••••••"
          required
        />
      </div>

      <div className="flex gap-4 pt-4">
        <button 
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1 py-4 bg-white/5 text-slate-400 border border-white/5 rounded-2xl font-bold hover:bg-white/10 transition-all disabled:opacity-50"
        >
          Cancel
        </button>
        <button 
          type="submit"
          disabled={isLoading}
          className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/10 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Verifying...
            </>
          ) : 'Enter System'}
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}} />
    </form>
  );
};
