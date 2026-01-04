import { useState, useEffect, useMemo } from 'react';
import { Wallet, TrendingUp, PieChart, ArrowUpRight, ArrowDownLeft, Plus, Trash2, X } from 'lucide-react';

interface Transaction {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  type: 'income' | 'expense';
}

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', name: 'Apple Store', amount: 999, category: 'Electronics', date: '2024-03-15', type: 'expense' },
  { id: '2', name: 'Salary', amount: 5000, category: 'Income', date: '2024-03-01', type: 'income' },
  { id: '3', name: 'Starbucks', amount: 6.50, category: 'Food', date: '2024-03-14', type: 'expense' },
];

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fintrack_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    type: 'expense' as 'income' | 'expense'
  });

  useEffect(() => {
    localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const stats = useMemo(() => {
    const netWorth = transactions.reduce((acc, t) =>
      t.type === 'income' ? acc + t.amount : acc - t.amount, 0
    );

    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
      }).format(amount).replace('INR', '₹').trim();
    };

    const monthlySavings = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);

    const expenseByCategory = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc: Record<string, number>, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});

    const topCategory = Object.entries(expenseByCategory)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'None';

    const topAmount = Object.entries(expenseByCategory)
      .sort(([, a], [, b]) => b - a)[0]?.[1] || 0;

    return { netWorth, monthlySavings, topCategory, topAmount, formatCurrency };
  }, [transactions]);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      name: formData.name,
      amount: parseFloat(formData.amount),
      category: formData.category,
      date: formData.date,
      type: formData.type
    };

    setTransactions([newTransaction, ...transactions]);
    setShowForm(false);
    setFormData({
      name: '',
      amount: '',
      category: 'Food',
      date: new Date().toISOString().split('T')[0],
      type: 'expense'
    });
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
        {/* Header */}
        <header className="flex justify-between items-center bg-card/50 backdrop-blur-xl p-6 rounded-2xl border border-border shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative">
            <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-br from-primary to-primary/50 bg-clip-text text-transparent">FinTrack</h1>
            <p className="text-muted-foreground font-medium">Elevate your financial intelligence.</p>
          </div>
          <div className="flex gap-4 relative">
            <button
              onClick={() => setShowForm(true)}
              className="group flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/25"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              Add Transaction
            </button>
          </div>
        </header>

        {/* Form Modal (Glassmorphism Overlay) */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in zoom-in duration-300">
            <div className="bg-card w-full max-w-md p-8 rounded-3xl border border-border shadow-2xl relative">
              <button
                onClick={() => setShowForm(false)}
                className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold mb-6">New Transaction</h2>

              <form onSubmit={handleAddTransaction} className="space-y-6">
                <div className="grid grid-cols-2 gap-2 p-1 bg-muted rounded-xl">
                  {['expense', 'income'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: t as 'income' | 'expense' })}
                      className={`py-2 rounded-lg text-sm font-bold capitalize transition-all ${formData.type === t
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground ml-1">Title</label>
                    <input
                      autoFocus
                      required
                      type="text"
                      placeholder="e.g. Netflix Subscription"
                      className="w-full mt-1 px-4 py-3 bg-muted border-none rounded-xl focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground ml-1">Amount (₹)</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="w-full mt-1 px-4 py-3 bg-muted border-none rounded-xl focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                        value={formData.amount}
                        onChange={e => setFormData({ ...formData, amount: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground ml-1">Category</label>
                      <select
                        className="w-full mt-1 px-4 py-3 bg-muted border-none rounded-xl focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none"
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                      >
                        <option>Food</option>
                        <option>Income</option>
                        <option>Electronics</option>
                        <option>Entertainment</option>
                        <option>Rent</option>
                        <option>Travel</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-muted-foreground ml-1">Date</label>
                    <input
                      type="date"
                      className="w-full mt-1 px-4 py-3 bg-muted border-none rounded-xl focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                      value={formData.date}
                      onChange={e => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-lg hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-primary/20"
                >
                  Confirm Entry
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Net Worth"
            value={stats.formatCurrency(stats.netWorth)}
            sub="Current Balance"
            icon={<Wallet className="w-6 h-6 text-primary" />}
            color="border-l-4 border-primary"
          />
          <StatCard
            title="Total Income"
            value={stats.formatCurrency(stats.monthlySavings)}
            sub="Lifetime Earnings"
            icon={<TrendingUp className="w-6 h-6 text-emerald-400" />}
            color="border-l-4 border-emerald-400"
          />
          <StatCard
            title="Top Spending"
            value={stats.topCategory}
            sub={`${stats.formatCurrency(stats.topAmount)} total`}
            icon={<PieChart className="w-6 h-6 text-rose-400" />}
            color="border-l-4 border-rose-400"
          />
        </div>

        {/* Transactions Section */}
        <div className="bg-card rounded-3xl border border-border shadow-2xl overflow-hidden backdrop-blur-md">
          <div className="p-8 border-b border-border flex justify-between items-center">
            <h2 className="text-2xl font-black">History</h2>
            <div className="text-sm font-medium text-muted-foreground bg-muted px-4 py-1 rounded-full">
              {transactions.length} entries
            </div>
          </div>
          <div className="divide-y divide-border">
            {transactions.length === 0 ? (
              <div className="p-20 text-center text-muted-foreground font-medium">
                No transactions yet. Start by adding one!
              </div>
            ) : (
              transactions.map((t) => (
                <div key={t.id} className="p-6 flex justify-between items-center hover:bg-white/5 transition-all group">
                  <div className="flex gap-5 items-center">
                    <div className={`p-3 rounded-2xl ${t.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'} group-hover:scale-110 transition-transform`}>
                      {t.type === 'income' ? (
                        <ArrowUpRight className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <ArrowDownLeft className="w-6 h-6 text-red-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-lg">{t.name}</p>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t.category} • {t.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <p className={`text-xl font-black ${t.type === 'income' ? 'text-emerald-400' : 'text-foreground'}`}>
                      {t.type === 'income' ? '+' : '-'}{stats.formatCurrency(t.amount)}
                    </p>
                    <button
                      onClick={() => deleteTransaction(t.id)}
                      className="p-3 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub, icon, color }: any) {
  return (
    <div className={`bg-card p-8 rounded-3xl border border-border shadow-xl space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1 ${color}`}>
      <div className="flex justify-between items-start">
        <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">{title}</p>
        <div className="p-2 bg-muted rounded-xl">{icon}</div>
      </div>
      <div>
        <p className="text-3xl font-black tracking-tighter">{value}</p>
        <p className="text-sm font-medium text-emerald-400/80 mt-1">{sub}</p>
      </div>
    </div>
  );
}

export default App;
