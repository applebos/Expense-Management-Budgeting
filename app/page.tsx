
"use client";

import { useState, useMemo, FC } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';

// --- MOCK DATA & TYPES ---
type Expense = {
  id: number;
  amount: number;
  category: string;
  description: string;
  date: string;
};

type Budget = {
  [category: string]: number;
};

const INITIAL_EXPENSES: Expense[] = [
  { id: 1, amount: 60, category: 'Food', description: 'Weekly groceries', date: '2024-07-20' },
  { id: 2, amount: 25, category: 'Transport', description: 'Gas for car', date: '2024-07-19' },
  { id: 3, amount: 150, category: 'Entertainment', description: 'Concert tickets', date: '2024-07-18' },
  { id: 4, amount: 30, category: 'Utilities', description: 'Internet bill', date: '2024-07-17' },
  { id: 5, amount: 45, category: 'Food', description: 'Dinner with friends', date: '2024-07-16' },
];

const INITIAL_BUDGETS: Budget = {
  'Food': 400,
  'Transport': 100,
  'Entertainment': 200,
  'Utilities': 150,
  'Other': 100,
};

const CATEGORIES = Object.keys(INITIAL_BUDGETS);
const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#00C49F'];

// --- HELPER COMPONENTS ---

const SummaryCard: FC<{ title: string; value: string; className?: string }> = ({ title, value, className }) => (
  <div className={`bg-gray-800 p-6 rounded-2xl shadow-lg text-center ${className}`}>
    <h3 className="text-lg text-gray-400">{title}</h3>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);

// --- MAIN COMPONENT ---

export default function FinancialDashboardPage() {
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [budgets, setBudgets] = useState<Budget>(INITIAL_BUDGETS);
  
  // Form state
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');

  const analysis = useMemo(() => {
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const totalBudget = Object.values(budgets).reduce((sum, b) => sum + b, 0);
    const remainingBudget = totalBudget - totalSpent;

    const spendingByCategory = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as { [category: string]: number });

    const pieChartData = Object.entries(spendingByCategory).map(([name, value]) => ({ name, value }));
    
    const barChartData = Object.entries(budgets).map(([category, budget]) => ({
        category,
        budget,
        spent: spendingByCategory[category] || 0,
    }));

    return { totalSpent, totalBudget, remainingBudget, pieChartData, barChartData };
  }, [expenses, budgets]);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const newExpense: Expense = {
      id: Date.now(),
      amount: parseFloat(amount),
      category,
      description,
      date: new Date().toISOString().split('T')[0],
    };
    setExpenses(prev => [newExpense, ...prev]);
    // Reset form
    setAmount('');
    setCategory(CATEGORIES[0]);
    setDescription('');
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 md:p-8">
      <header className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          Personal Finance Dashboard
        </h1>
        <p className="text-lg text-gray-400 mt-2">Track, Analyze, and Budget Your Spending</p>
      </header>

      {/* --- Summary Cards --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <SummaryCard title="Total Spent" value={`$${analysis.totalSpent.toFixed(2)}`} className="text-red-400" />
        <SummaryCard title="Total Budget" value={`$${analysis.totalBudget.toFixed(2)}`} className="text-blue-400" />
        <SummaryCard title="Remaining" value={`$${analysis.remainingBudget.toFixed(2)}`} className={analysis.remainingBudget > 0 ? 'text-green-400' : 'text-yellow-400'} />
      </div>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* --- Left Column: Add Expense & Recent Expenses --- */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-purple-300">Add New Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} required className="w-full bg-gray-700 p-2 rounded-md border border-gray-600" />
              <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-gray-700 p-2 rounded-md border border-gray-600">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="text" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required className="w-full bg-gray-700 p-2 rounded-md border border-gray-600" />
              <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Add Expense</button>
            </form>
          </div>

          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4 text-purple-300">Recent Expenses</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {expenses.map(exp => (
                    <div key={exp.id} className="flex justify-between items-center bg-gray-700 p-3 rounded-md">
                        <div>
                            <p className="font-semibold">{exp.description}</p>
                            <p className="text-sm text-gray-400">{exp.category} - {exp.date}</p>
                        </div>
                        <p className="font-bold text-red-400">${exp.amount.toFixed(2)}</p>
                    </div>
                ))}
            </div>
          </div>
        </div>

        {/* --- Right Column: Charts --- */}
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
             <h2 className="text-2xl font-semibold mb-4 text-center text-pink-400">Spending by Category</h2>
             <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={analysis.pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label={(entry) => entry.name}>
                     {analysis.pieChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                </PieChart>
             </ResponsiveContainer>
           </div>
           <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
              <h2 className="text-2xl font-semibold mb-4 text-center text-pink-400">Budget vs. Spending</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analysis.barChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <XAxis dataKey="category" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} cursor={{fill: 'rgba(156, 163, 175, 0.1)'}} />
                    <Legend />
                    <Bar dataKey="budget" fill="#4f46e5" name="Budget" />
                    <Bar dataKey="spent" fill="#db2777" name="Spent" />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </main>
    </div>
  );
}
