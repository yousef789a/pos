/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Store as StoreIcon, Settings, Terminal, Plus, LogOut } from 'lucide-react';
import { DashboardOverview } from './components/DashboardOverview';
import { TransactionsList } from './components/TransactionsList';
import { POSSimulator } from './components/POSSimulator';
import { Store, Product } from './types';
import { cn } from './lib/utils';

type View = 'dashboard' | 'transactions' | 'simulator';

export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  // Use a refresh key to prompt children to re-fetch data when a simulated txn happens
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetch('/api/stores').then(res => res.json()).then(setStores);
    fetch('/api/products').then(res => res.json()).then(setProducts);
  }, []);

  const handleTransactionComplete = () => {
    setRefreshKey(prev => prev + 1);
  };

  const navItems: { id: View; label: string; icon: React.FC<any> }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: StoreIcon },
    { id: 'simulator', label: 'POS Terminal (Demo)', icon: Terminal },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 font-sans flex text-zinc-100">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-950 flex flex-col hidden md:flex sticky top-0 h-screen">
        <div className="p-8 pb-12">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-zinc-100 text-zinc-950 rounded flex items-center justify-center font-bold tracking-tighter">
               <div className="w-4 h-4 bg-zinc-950 rotate-45"></div>
             </div>
             <span className="font-semibold tracking-tight text-xl">UniPOS</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors mb-1",
                activeView === item.id 
                  ? "bg-zinc-900 text-white" 
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto border-t border-zinc-900">
           <button className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50 transition-colors">
              <LogOut className="w-4 h-4" />
              Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="h-20 px-6 lg:px-10 border-b border-zinc-900 bg-zinc-950 flex items-center shrink-0">
            <h1 className="text-lg font-light tracking-tight text-zinc-100 capitalize">
              {navItems.find(i => i.id === activeView)?.label || 'Dashboard'}
            </h1>
        </header>

        <div className="p-6 lg:p-10 flex-1 max-w-7xl mx-auto w-full overflow-y-auto">
          {activeView === 'dashboard' && <DashboardOverview refreshKey={refreshKey} />}
          {activeView === 'transactions' && <TransactionsList refreshKey={refreshKey} />}
          {activeView === 'simulator' && (
            <POSSimulator 
              stores={stores} 
              products={products} 
              onTransactionComplete={handleTransactionComplete} 
            />
          )}
        </div>
      </main>
    </div>
  );
}

