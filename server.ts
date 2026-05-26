import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { v4 as uuidv4 } from "uuid";
import cors from "cors";

// --- IN-MEMORY DATA STORE ---
const stores = [
  { id: "store-1", name: "Main Street Branch", location: "Downtown", active: true },
  { id: "store-2", name: "Westside Mall", location: "Westside", active: true },
];

const products = [
  { id: "prod-1", name: "Classic T-Shirt", price: 25.00 },
  { id: "prod-2", name: "Denim Jacket", price: 85.00 },
  { id: "prod-3", name: "Running Sneakers", price: 120.00 },
  { id: "prod-4", name: "Coffee Mug", price: 12.00 },
];

// Seed some initial transactions
const initialTransactions = Array.from({ length: 15 }).map((_, i) => {
  const store = stores[Math.floor(Math.random() * stores.length)];
  const productCount = Math.floor(Math.random() * 3) + 1;
  const items = Array.from({ length: productCount }).map(() => products[Math.floor(Math.random() * products.length)]);
  const totalAmount = items.reduce((sum, item) => sum + item.price, 0);
  
  return {
    id: `txn-${uuidv4().substring(0, 8)}`,
    storeId: store.id,
    storeName: store.name,
    amount: totalAmount,
    items,
    status: "completed",
    paymentMethod: Math.random() > 0.5 ? "credit_card" : "cash",
    timestamp: new Date(Date.now() - Math.floor(Math.random() * 10 * 24 * 60 * 60 * 1000)).toISOString(),
  };
});

let transactions = [...initialTransactions];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors()); // Allow POS to be embedded anywhere
  app.use(express.json());

  // --- API ROUTES ---

  // Dashboard Metrics
  app.get("/api/dashboard", (req, res) => {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
    const completedTransactions = transactions.filter(t => t.status === "completed").length;
    
    // Revenue by store
    const revenueByStore = stores.map(store => {
      const storeTxns = transactions.filter(t => t.storeId === store.id);
      return {
        id: store.id,
        name: store.name,
        revenue: storeTxns.reduce((sum, t) => sum + t.amount, 0),
        transactions: storeTxns.length
      };
    });

    // Recent transactions
    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);

    res.json({
      totalRevenue,
      transactionCount: completedTransactions,
      averageOrderValue: completedTransactions ? totalRevenue / completedTransactions : 0,
      revenueByStore,
      recentTransactions,
      totalStores: stores.length
    });
  });

  // Stores
  app.get("/api/stores", (req, res) => {
    res.json(stores);
  });

  // Products
  app.get("/api/products", (req, res) => {
    res.json(products);
  });

  // Transactions
  app.get("/api/transactions", (req, res) => {
    const sorted = [...transactions].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    res.json(sorted);
  });

  // Embeddable POS Checkout API
  // This would be called by the embedded widget on foreign websites
  app.post("/api/pos/checkout", (req, res) => {
    const { storeId, items, paymentMethod } = req.body;
    
    if (!storeId || !items || !items.length) {
      return res.status(400).json({ error: "Invalid request. storeId and items are required." });
    }

    const store = stores.find(s => s.id === storeId);
    if (!store) {
      return res.status(404).json({ error: "Store not found." });
    }

    // Process payment (mock)
    const amount = items.reduce((sum: number, item: any) => sum + item.price, 0);
    
    const newTxn = {
      id: `txn-${uuidv4().substring(0, 8)}`,
      storeId,
      storeName: store.name,
      amount,
      items,
      paymentMethod: paymentMethod || "credit_card",
      status: "completed",
      timestamp: new Date().toISOString(),
    };

    transactions.push(newTxn);
    console.log(`[POS] New transaction processed for ${store.name}: $${amount}`);
    
    // In a real app, integrate Stripe, Square, or another processor here.

    // Simulate network delay
    setTimeout(() => {
       res.json({ success: true, transaction: newTxn });
    }, 800);
  });


  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
