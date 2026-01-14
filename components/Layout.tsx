
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  onLogout?: () => void;
  showLogout?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, title, onLogout, showLogout }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">L</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">{title}</h1>
        </div>
        {showLogout && (
          <button 
            onClick={onLogout}
            className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Logout
          </button>
        )}
      </header>
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};
