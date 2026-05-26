import React, { useEffect, useState } from 'react';
import { DashboardMetrics } from '@/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Store, ShoppingBag, CreditCard, DollarSign, Activity } from 'lucide-react';
import { format } from 'date-fns';

export function DashboardOverview({ refreshKey }: { refreshKey: number }) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setMetrics(data);
        setLoading(false);
      });
  }, [refreshKey]);

  if (loading || !metrics) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-400">
        <Activity className="w-6 h-6 animate-pulse" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Revenue', value: `$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: DollarSign },
    { label: 'Total Orders', value: metrics.transactionCount.toLocaleString(), icon: ShoppingBag },
    { label: 'Avg Order Value', value: `$${metrics.averageOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: CreditCard },
    { label: 'Active Stores', value: metrics.totalStores.toString(), icon: Store },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-zinc-500 text-xs uppercase tracking-wider">{stat.label}</span>
              <div className="p-2 bg-zinc-800 rounded-lg shrink-0">
                <stat.icon className="w-4 h-4 text-zinc-400" />
              </div>
            </div>
            <div className="text-3xl font-light text-zinc-100">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Chart */}
        <div className="lg:col-span-3 bg-zinc-900 rounded-3xl border border-zinc-800 p-8 flex flex-col">
          <h3 className="text-lg font-light text-zinc-100 mb-12">Sales Velocity</h3>
          <div className="flex-1 w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.revenueByStore} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#71717a', textTransform: 'uppercase' }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#71717a' }}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  cursor={{ fill: '#27272a' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #3f3f46', backgroundColor: '#18181b', color: '#f4f4f5' }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Revenue']}
                />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                  {metrics.revenueByStore.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#f4f4f5' : '#27272a'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex-1 flex flex-col">
            <h3 className="text-sm text-zinc-400 mb-4 font-medium uppercase tracking-widest">Recent Activity</h3>
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="space-y-4">
                {metrics.recentTransactions.map(txn => (
                  <div key={txn.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-800 rounded flex items-center justify-center text-xs italic font-serif text-zinc-300">
                        {txn.storeName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-zinc-100">{txn.storeName}</p>
                        <p className="text-xs text-zinc-600">{format(new Date(txn.timestamp), 'MMM d, h:mm a')}</p>
                      </div>
                    </div>
                    <span className="text-emerald-500">+${txn.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
