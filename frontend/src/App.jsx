
import {
  LayoutDashboard, Package, ShoppingCart, Boxes, Users, Truck,
  Wallet, ChartNoAxesCombined, Bell, Search, Menu, IndianRupee,
  AlertTriangle, ArrowUpRight, CalendarDays, Plus, X
} from "lucide-react";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts";

import { useMemo, useState } from "react";

import Stock from "./pages/Stock";
import Purchases from "./pages/Purchases";
import Sales from "./pages/Sales";
import Employees from "./pages/Employees";
import Expenses from "./pages/Expenses";
import Reports from "./pages/Reports";
import { useBusinessData } from "./context/BusinessDataContext";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Stock", icon: Package },
  { name: "Purchases", icon: Truck },
  { name: "Sales", icon: ShoppingCart },
  { name: "Employees", icon: Users },
  { name: "Expenses", icon: Wallet },
  { name: "Reports", icon: ChartNoAxesCombined },
];

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm min-w-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-stone-500">{title}</p>
        <div className="bg-orange-50 text-orange-700 p-3 rounded-xl shrink-0">
          <Icon size={21} />
        </div>
      </div>
      <h2 className="text-2xl sm:text-3xl font-bold text-stone-800 mt-5">
        {value}
      </h2>
      <p className="text-xs text-stone-400 mt-3">{subtitle}</p>
    </div>
  );
}

function Dashboard() {
  const { stock, purchases, sales, employees, expenses } = useBusinessData();

  const totalSales = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalStock = stock.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  const lowStockItems = stock.filter(
    item => Number(item.quantity) <= Number(item.minStock)
  );

  const salesData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const months = Array.from({ length: 12 }, (_, index) => ({
      key: `${currentYear}-${String(index + 1).padStart(2, "0")}`,
      month: new Date(currentYear, index, 1).toLocaleDateString("en-IN", {
        month: "short",
      }),
      sales: 0,
      expenses: 0,
    }));

    sales.forEach(item => {
      const month = months.find(
        row => row.key === String(item.date || "").slice(0, 7)
      );
      if (month) month.sales += Number(item.amount || 0);
    });

    expenses.forEach(item => {
      const month = months.find(
        row => row.key === String(item.date || "").slice(0, 7)
      );
      if (month) month.expenses += Number(item.amount || 0);
    });

    return months;
  }, [sales, expenses]);

  const transactions = useMemo(() => {
    const rows = [
      ...sales.map(item => ({
        id: `sale-${item.id}`,
        name: item.customer || item.product || "Sale",
        type: "Sale",
        date: item.date,
        amount: item.amount,
      })),
      ...purchases.map(item => ({
        id: `purchase-${item.id}`,
        name: item.supplier || item.material || "Purchase",
        type: "Purchase",
        date: item.date,
        amount: item.amount,
      })),
      ...expenses.map(item => ({
        id: `expense-${item.id}`,
        name: item.description || item.category || "Expense",
        type: "Expense",
        date: item.date,
        amount: item.amount,
      })),
    ];

    return rows.sort((a, b) =>
      String(b.date || "").localeCompare(String(a.date || ""))
    ).slice(0, 8);
  }, [sales, purchases, expenses]);

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-stone-800">
            Welcome Back, Owner! 👋
          </h1>
          <p className="text-sm text-stone-500">
            Here's what's happening with your business today.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium shadow-sm"
        >
          <Plus size={18} /> Quick Action
        </button>
      </div>

      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Sales"
          value={formatCurrency(totalSales)}
          subtitle={`${sales.length} sales entries`}
          icon={IndianRupee}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses)}
          subtitle={`${expenses.length} expense entries`}
          icon={Wallet}
        />
        <StatCard
          title="Available Stock"
          value={`${totalStock.toLocaleString("en-IN")} KG`}
          subtitle={`${lowStockItems.length} low-stock items`}
          icon={Boxes}
        />
        <StatCard
          title="Total Employees"
          value={employees.length}
          subtitle="Employee records"
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm min-w-0">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div className="space-y-1.5">
              <h3 className="font-bold text-lg text-stone-800">
                Sales Overview
              </h3>
              <p className="text-xs text-stone-400">
                Monthly sales and expenses
              </p>
            </div>
            <div className="text-sm border border-stone-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <CalendarDays size={16} /> {new Date().getFullYear()}
            </div>
          </div>

          <div className="h-[250px] sm:h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A33B3F" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#A33B3F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EEEB" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#A8A29E" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#A8A29E" }} width={45} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Area type="monotone" dataKey="sales" name="Sales" stroke="#9A343A" fill="url(#salesColor)" strokeWidth={3} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#D69B47" fill="transparent" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm">
          <div className="flex justify-between items-center gap-3 mb-6">
            <div className="space-y-1">
              <h3 className="font-bold text-lg">Stock Alerts</h3>
              <p className="text-xs text-stone-400">Inventory status</p>
            </div>
            <AlertTriangle className="text-orange-500" size={21} />
          </div>

          <div className="space-y-5">
            {stock.length === 0 && (
              <p className="text-sm text-stone-400">No stock items available.</p>
            )}

            {stock.map(item => {
              const isLow =
                Number(item.quantity) <= Number(item.minStock);

              return (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-stone-400">
                      {item.quantity} KG available
                    </p>
                  </div>
                  <span className={`text-xs px-3 py-1.5 rounded-full shrink-0 ${
                    isLow ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                  }`}>
                    {isLow ? "Low" : "Good"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="w-full mt-7 pt-5 border-t border-stone-100 text-sm text-[#8B3035] font-semibold flex items-center justify-center gap-2">
            Stock Overview <ArrowUpRight size={16} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <h3 className="font-bold text-lg">Recent Transactions</h3>
            <p className="text-xs text-stone-400">Latest business activities</p>
          </div>
          <span className="text-sm text-[#8B3035] font-semibold">
            {transactions.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(item => (
                <tr key={item.id} className="border-t border-stone-100 text-sm">
                  <td className="px-6 py-5 font-medium">{item.name}</td>
                  <td className="px-6 py-5 text-stone-500">{item.type}</td>
                  <td className="px-6 py-5 text-stone-500">{formatDate(item.date)}</td>
                  <td className="px-6 py-5 font-semibold">
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1.5 rounded-full text-xs bg-green-50 text-green-700">
                      Recorded
                    </span>
                  </td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-stone-400">
                    No transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#F1EFEC] p-3 sm:p-4 lg:p-5 flex gap-4 text-stone-800">

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed top-3 left-3 z-50 h-[calc(100vh-1.5rem)] w-[min(280px,85vw)] rounded-2xl overflow-hidden bg-[#521C20] text-white flex flex-col transition-transform duration-300 shrink-0 -translate-x-[120%] ${
        sidebarOpen ? "translate-x-0" : ""
      } lg:relative lg:top-auto lg:left-auto lg:translate-x-0 lg:w-[250px] lg:h-[calc(100vh-2.5rem)] lg:sticky lg:self-start`}>
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-400 rounded-xl flex items-center justify-center text-[#521C20] font-bold text-xl">
                L
              </div>
              <div className="space-y-1">
                <h1 className="font-bold text-lg tracking-wide">LONKAR</h1>
                <p className="text-xs text-orange-200 tracking-widest">MASALE</p>
              </div>
            </div>
            <button className="lg:hidden p-2 rounded-lg hover:bg-white/10" onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>
          <p className="text-xs text-white/50 mt-5">Business Management System</p>
        </div>

        <div className="px-4 py-6 flex-1 overflow-y-auto">
          <p className="text-[10px] text-white/40 uppercase tracking-widest px-3 mb-4">
            Main Menu
          </p>
          <nav className="space-y-2">
            {navigation.map(item => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm transition ${
                    active ? "bg-orange-400 text-[#521C20] font-semibold shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10">
          <div className="bg-white/10 rounded-xl p-4 space-y-1.5">
            <p className="text-sm font-semibold">Tirumala Industries</p>
            <p className="text-xs text-white/50">MIDC, Parbhani 431401</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 min-h-[calc(100vh-2rem)] rounded-2xl overflow-hidden bg-[#F8F7F5] shadow-sm">
        <header className="bg-white border-b border-stone-100 px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between sticky top-0 z-30 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden p-2 rounded-lg hover:bg-stone-100" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <div className="min-w-0 space-y-1">
              <h2 className="font-bold text-base sm:text-lg truncate">{activePage}</h2>
              <p className="text-[10px] sm:text-xs text-stone-400 truncate">
                Lonkar Masale / {activePage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center bg-stone-50 border border-stone-100 rounded-xl px-3 py-2.5">
              <Search size={17} className="text-stone-400 shrink-0" />
              <input placeholder="Search anything..." className="bg-transparent outline-none text-sm pl-2 w-36" />
            </div>
            <button className="relative p-2.5 rounded-xl bg-stone-50 hover:bg-stone-100">
              <Bell size={19} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="w-9 h-9 rounded-full bg-[#521C20] text-white flex items-center justify-center font-bold text-sm shrink-0">
              O
            </div>
          </div>
        </header>

        <div className="w-full max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 lg:py-9 space-y-7">
          {activePage === "Dashboard" ? (
            <Dashboard />
          ) : activePage === "Stock" ? (
            <Stock />
          ) : activePage === "Purchases" ? (
            <Purchases />
          ) : activePage === "Sales" ? (
            <Sales />
          ) : activePage === "Employees" ? (
            <Employees />
          ) : activePage === "Expenses" ? (
            <Expenses />
          ) : activePage === "Reports" ? (
            <Reports />
          ) : null}

          <p className="text-center text-xs text-stone-400 pt-4 pb-2 border-t border-stone-100">
            © 2026 Lonkar Masale | Tirumala Industries, Parbhani
          </p>
        </div>
      </main>
    </div>
  );
}
