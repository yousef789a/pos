import React, { useEffect, useState } from 'react';
import { Transaction } from '@/types';
import { format } from 'date-fns';
import { Receipt, Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TransactionsList({ refreshKey }: { refreshKey: number }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/transactions')
      .then(res => res.json())
      .then(data => {
        setTransactions(data);
        setLoading(false);
      });
  }, [refreshKey]);

  const filtered = transactions.filter(t => 
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.storeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-zinc-900 rounded-3xl border border-zinc-800 shadow-sm animate-in fade-in duration-500 flex flex-col min-h-[500px]">
      <div className="p-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-light text-zinc-100 tracking-tight text-lg">Transaction History</h2>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search ID or Store..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-zinc-800 rounded-lg text-sm bg-zinc-950 text-zinc-100 focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-700 transition-colors w-64"
            />
          </div>
          <button className="p-2 border border-zinc-800 rounded-lg text-zinc-400 hover:bg-zinc-800 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-0 overflow-x-auto flex-1">
        <table className="w-full text-left text-sm text-zinc-400 border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/50">
              <th className="px-6 py-4 font-medium text-zinc-500 whitespace-nowrap">Transaction ID</th>
              <th className="px-6 py-4 font-medium text-zinc-500 whitespace-nowrap">Store</th>
              <th className="px-6 py-4 font-medium text-zinc-500 whitespace-nowrap">Date & Time</th>
              <th className="px-6 py-4 font-medium text-zinc-500 whitespace-nowrap">Status</th>
              <th className="px-6 py-4 font-medium text-zinc-500 whitespace-nowrap text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">Loading transactions...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">No transactions found.</td>
              </tr>
            ) : (
              filtered.map((txn, idx) => (
                <tr key={txn.id} className={cn("hover:bg-zinc-800/50 transition-colors", idx !== filtered.length -1 && "border-b border-zinc-800/50")}>
                  <td className="px-6 py-4 font-mono text-zinc-100 flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-zinc-500" />
                    {txn.id}
                  </td>
                  <td className="px-6 py-4 font-medium text-zinc-100">{txn.storeName}</td>
                  <td className="px-6 py-4 font-mono text-xs text-zinc-500 whitespace-nowrap">
                    {format(new Date(txn.timestamp), 'MMM dd, yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium tracking-tight inline-block",
                      txn.status === 'completed' ? "bg-emerald-500/10 text-emerald-400" :
                      txn.status === 'pending' ? "bg-amber-500/10 text-amber-400" : 
                      "bg-red-500/10 text-red-400"
                    )}>
                      {txn.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-light text-zinc-100 text-right whitespace-nowrap">
                    ${txn.amount.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
