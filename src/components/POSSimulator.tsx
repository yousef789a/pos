import React, { useState } from 'react';
import { CreditCard, Coins, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product, Store } from '@/types';

interface POSSimulatorProps {
  products: Product[];
  stores: Store[];
  onTransactionComplete: () => void;
}

export function POSSimulator({ products, stores, onTransactionComplete }: POSSimulatorProps) {
  const [selectedStore, setSelectedStore] = useState<string>(stores[0]?.id || '');
  const [cart, setCart] = useState<Product[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const addToCart = (product: Product) => {
    setCart((prev) => [...prev, product]);
    setStatus('idle');
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = async (method: 'credit_card' | 'cash') => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    setStatus('idle');

    try {
      const response = await fetch('/api/pos/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: selectedStore,
          items: cart,
          paymentMethod: method,
        }),
      });

      if (!response.ok) throw new Error('Transaction failed');
      
      const data = await response.json();
      if (data.success) {
        setStatus('success');
        setCart([]);
        onTransactionComplete();
      } else {
        throw new Error('Transaction failed');
      }
    } catch (error) {
      console.error(error);
      setStatus('error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!stores.length || !products.length) return null;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl shadow-sm text-zinc-100 flex flex-col md:flex-row min-h-[500px]">
      {/* Product Selection Area */}
      <div className="flex-1 p-6 border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-light tracking-tight">Terminal Simulator</h2>
          <select 
            value={selectedStore} 
            onChange={(e) => setSelectedStore(e.target.value)}
            className="text-sm bg-zinc-950 border-zinc-800 border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-700"
          >
            {stores.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 overflow-y-auto">
          {products.map(product => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              disabled={isProcessing}
              className="p-4 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-950/50 hover:bg-zinc-800 transition-all text-left flex flex-col justify-between h-28 disabled:opacity-50"
            >
              <span className="font-medium text-sm block mb-2">{product.name}</span>
              <span className="text-emerald-400 font-medium">${product.price.toFixed(2)}</span>
            </button>
          ))}
        </div>
        
        <div className="mt-8 text-xs text-zinc-500 bg-zinc-950/50 p-4 rounded-xl flex items-start gap-3 border border-zinc-800/50">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>This panel simulates how the POS widget would look embedded on a franchisee's device or external website. It communicates securely with the central UniPOS backend.</p>
        </div>
      </div>

      {/* Cart & Checkout Area */}
      <div className="w-full md:w-[340px] bg-zinc-950/30 flex flex-col p-6 rounded-r-3xl">
        <h3 className="font-medium text-zinc-400 tracking-tight mb-4 uppercase text-sm">Current Order</h3>
        
        <div className="flex-1 overflow-y-auto min-h-[200px]">
          {cart.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-zinc-600">
              Cart is empty
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((item, idx) => (
                <li key={idx} className="flex justify-between items-center group bg-zinc-900 p-3 rounded-lg border border-zinc-800 shadow-sm text-sm">
                  <span className="truncate pr-3">{item.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-medium">${item.price.toFixed(2)}</span>
                    <button 
                      onClick={() => removeFromCart(idx)}
                      disabled={isProcessing}
                      className="text-zinc-600 hover:text-red-400 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pt-6 border-t border-zinc-800 mt-4">
          <div className="flex justify-between items-center mb-6 text-xl">
            <span className="text-zinc-400 font-light tracking-tight">Total</span>
            <span className="font-light text-zinc-100">${total.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleCheckout('credit_card')}
              disabled={cart.length === 0 || isProcessing}
              className={cn(
                "flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all",
                cart.length === 0 || isProcessing
                  ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                  : "bg-zinc-100 text-zinc-950 hover:bg-zinc-200 active:scale-[0.98]"
              )}
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
              Card
            </button>
            <button
              onClick={() => handleCheckout('cash')}
              disabled={cart.length === 0 || isProcessing}
              className={cn(
                "flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all text-sm",
                cart.length === 0 || isProcessing
                  ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                  : "bg-zinc-900 border border-zinc-700 text-zinc-100 hover:bg-zinc-800 shadow-sm active:scale-[0.98]"
              )}
            >
              <Coins className="w-4 h-4" />
              Cash
            </button>
          </div>

          {status === 'success' && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-emerald-400 bg-emerald-950/30 py-2 rounded-lg border border-emerald-900/50">
              <CheckCircle className="w-4 h-4" /> Payment successful
            </div>
          )}
           {status === 'error' && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-red-400 bg-red-950/30 py-2 rounded-lg border border-red-900/50">
              <AlertCircle className="w-4 h-4" /> Payment failed
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
