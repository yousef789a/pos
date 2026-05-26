export type Store = {
  id: string;
  name: string;
  location: string;
  active: boolean;
};

export type Product = {
  id: string;
  name: string;
  price: number;
};

export type TransactionItem = Product;

export type Transaction = {
  id: string;
  storeId: string;
  storeName: string;
  amount: number;
  items: TransactionItem[];
  status: 'completed' | 'failed' | 'pending';
  paymentMethod: string;
  timestamp: string;
};

export type DashboardMetrics = {
  totalRevenue: number;
  transactionCount: number;
  averageOrderValue: number;
  revenueByStore: { id: string; name: string; revenue: number; transactions: number }[];
  recentTransactions: Transaction[];
  totalStores: number;
};
