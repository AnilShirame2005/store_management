
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Boxes,
  Users,
  Truck,
  Wallet,
  ChartNoAxesCombined,
  Bell,
  Search,
  Menu,
  IndianRupee,
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Plus,
  X,
  ChevronDown,
  LogIn,
  LogOut,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { useEffect, useMemo, useRef, useState } from "react";

import Stock from "./pages/Stock";
import Purchases from "./pages/Purchases";
import Sales from "./pages/Sales";
import Employees from "./pages/Employees";
import Expenses from "./pages/Expenses";
import Reports from "./pages/Reports";

import ToastBanner from "./components/ToastBanner";
import { useBusinessData } from "./context/BusinessDataContext";
import { useAuth } from "./context/AuthContext";

import {
  formatCurrency,
  formatDisplayDate,
  formatQuantity,
  getMonthlyPerformanceSeries,
  getRecentTransactions,
  isLowStockItem,
} from "./utils/businessCalculations";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Stock", icon: Package },
  { name: "Purchases", icon: Truck },
  { name: "Sales", icon: ShoppingCart },
  { name: "Employees", icon: Users },
  { name: "Expenses", icon: Wallet },
  { name: "Reports", icon: ChartNoAxesCombined },
];

const quickActions = [
  { label: "Add Sale", module: "Sales", icon: ShoppingCart },
  { label: "Add Purchase", module: "Purchases", icon: Truck },
  { label: "Add Expense", module: "Expenses", icon: Wallet },
  { label: "Add Stock", module: "Stock", icon: Package },
];

function StatCard({ title, value, subtitle, icon: Icon, highlight }) {
  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm min-w-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-stone-500">{title}</p>

        <div
          className={`p-3 rounded-xl shrink-0 ${
            highlight === "red"
              ? "bg-red-50 text-red-600"
              : highlight === "green"
                ? "bg-green-50 text-green-700"
                : "bg-orange-50 text-orange-700"
          }`}
        >
          <Icon size={21} />
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-bold text-stone-800 mt-4 break-words">
        {value}
      </h2>

      <p className="text-xs text-stone-500 mt-2">{subtitle}</p>
    </div>
  );
}

function Dashboard({ onNavigate, onQuickAdd }) {
  const { stock, purchases, sales, expenses, summaries } =
    useBusinessData();

  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [yearFilter, setYearFilter] = useState("all");
  const quickMenuRef = useRef(null);

  useEffect(() => {
    if (!quickMenuOpen) return undefined;

    const handleOutside = (e) => {
      if (quickMenuRef.current && !quickMenuRef.current.contains(e.target)) {
        setQuickMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () => document.removeEventListener("mousedown", handleOutside);
  }, [quickMenuOpen]);

  const availableYears = useMemo(() => {
    const years = new Set();

    [...sales, ...purchases, ...expenses].forEach((item) => {
      if (item.date && item.date.length >= 4) {
        years.add(item.date.slice(0, 4));
      }
    });

    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [sales, purchases, expenses]);

  const chartData = useMemo(
    () =>
      getMonthlyPerformanceSeries(
        { sales, purchases, expenses },
        yearFilter
      ),
    [sales, purchases, expenses, yearFilter]
  );

  const recentTransactions = useMemo(
    () => getRecentTransactions({ sales, purchases, expenses }, 6),
    [sales, purchases, expenses]
  );

  const orderedStockAlerts = useMemo(() => {
    return [...stock]
      .sort((a, b) => Number(isLowStockItem(b)) - Number(isLowStockItem(a)))
      .slice(0, 5);
  }, [stock]);

  const recentPurchases = useMemo(
    () =>
      [...purchases]
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 3),
    [purchases]
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-stone-800">
            Welcome Back, Owner
          </h1>

          <p className="text-sm text-stone-500">
            Live overview of Lonkar Masale daily business operations.
          </p>
        </div>

        <div className="relative" ref={quickMenuRef}>
          <button
            type="button"
            onClick={() => setQuickMenuOpen((prev) => !prev)}
            className="w-full sm:w-auto bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium shadow-sm transition"
            aria-expanded={quickMenuOpen}
            aria-haspopup="menu"
          >
            <Plus size={18} />
            Quick Action
            <ChevronDown size={16} />
          </button>

          {quickMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl z-40"
            >
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Create New Entry
              </p>

              {quickActions.map((action) => {
                const ActionIcon = action.icon;

                return (
                  <button
                    key={action.module}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setQuickMenuOpen(false);
                      onQuickAdd(action.module);
                    }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-[#751d2b] transition text-left"
                  >
                    <ActionIcon size={17} className="text-[#8B3035]" />
                    {action.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Sales"
          value={formatCurrency(summaries.sales.totalAmount)}
          subtitle={`${summaries.sales.count} sales entries • ${formatQuantity(summaries.sales.totalQuantity)}`}
          icon={IndianRupee}
          highlight="green"
        />

        <StatCard
          title="Total Expenses"
          value={formatCurrency(summaries.expenses.totalAmount)}
          subtitle={`${summaries.expenses.count} expense entries`}
          icon={Wallet}
          highlight="red"
        />

        <StatCard
          title="Available Stock"
          value={formatQuantity(summaries.stock.totalQuantity)}
          subtitle={`${summaries.stock.totalItems} items • ${summaries.stock.lowStockCount} low stock`}
          icon={Boxes}
        />

        <StatCard
          title="Total Employees"
          value={String(summaries.employees.totalEmployees)}
          subtitle={`Monthly payroll: ${formatCurrency(summaries.employees.totalMonthlySalary)}`}
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm min-w-0">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div className="space-y-1">
              <h3 className="font-bold text-lg text-stone-800">
                Sales Overview
              </h3>

              <p className="text-xs text-stone-400">
                Monthly sales, purchases, and expenses from live records
              </p>
            </div>

            <div className="flex items-center gap-2 border border-stone-200 rounded-xl px-3 py-2 text-sm bg-stone-50">
              <CalendarDays size={16} className="text-stone-500" />

              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter chart by year"
                className="bg-transparent outline-none text-sm font-medium text-stone-700"
              >
                <option value="all">All Periods</option>

                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Year {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="h-[260px] sm:h-[300px] w-full min-w-0">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#F0EEEB"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#78716C" }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#78716C" }}
                    width={60}
                    tickFormatter={(v) =>
                      `₹${Number(v).toLocaleString("en-IN")}`
                    }
                  />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E7E5E4",
                    }}
                  />

                  <Legend wrapperStyle={{ fontSize: "12px" }} />

                  <Bar
                    dataKey="sales"
                    name="Sales"
                    fill="#8B3035"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />

                  <Bar
                    dataKey="purchases"
                    name="Purchases"
                    fill="#EA580C"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />

                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#D97706"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-stone-400">
                No sales, purchase, or expense records yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center gap-3 mb-5">
              <div className="space-y-1">
                <h3 className="font-bold text-lg text-stone-800">
                  Low Stock Alerts
                </h3>

                <p className="text-xs text-stone-400">
                  {summaries.stock.lowStockCount > 0
                    ? `${summaries.stock.lowStockCount} item(s) at or below minimum`
                    : "All items are adequately stocked"}
                </p>
              </div>

              <AlertTriangle
                className={
                  summaries.stock.lowStockCount > 0
                    ? "text-red-500"
                    : "text-orange-500"
                }
                size={21}
              />
            </div>

            <div className="space-y-4">
              {orderedStockAlerts.map((item) => {
                const isLow = isLowStockItem(item);

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-medium text-stone-800 truncate">
                        {item.name}
                      </p>

                      <p className="text-xs text-stone-400">
                        {formatQuantity(item.quantity)} available (min{" "}
                        {formatQuantity(item.minStock)})
                      </p>
                    </div>

                    <span
                      className={`text-xs px-3 py-1.5 rounded-full shrink-0 font-medium ${
                        isLow
                          ? "bg-red-50 text-red-600"
                          : "bg-green-50 text-green-600"
                      }`}
                    >
                      {isLow ? "Low Stock" : "In Stock"}
                    </span>
                  </div>
                );
              })}

              {orderedStockAlerts.length === 0 && (
                <p className="text-sm text-stone-400 py-6 text-center">
                  No stock items added yet.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("Stock")}
            className="w-full mt-6 pt-4 border-t border-stone-100 text-sm text-[#8B3035] hover:text-[#521C20] font-semibold flex items-center justify-center gap-2 transition"
          >
            Manage Stock <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-bold text-lg text-stone-800">
                  Purchase Overview
                </h3>

                <p className="text-xs text-stone-400">
                  Raw material & stock procurement summary
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("Purchases")}
                className="text-xs font-semibold text-[#8B3035] hover:underline flex items-center gap-1"
              >
                View Purchases <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <div className="rounded-xl bg-stone-50 p-3.5">
                <p className="text-xs text-stone-500">Entries</p>
                <p className="mt-1 text-lg font-bold text-stone-800">
                  {summaries.purchases.count}
                </p>
              </div>

              <div className="rounded-xl bg-stone-50 p-3.5">
                <p className="text-xs text-stone-500">Quantity</p>
                <p className="mt-1 text-lg font-bold text-stone-800">
                  {formatQuantity(summaries.purchases.totalQuantity)}
                </p>
              </div>

              <div className="rounded-xl bg-orange-50/80 p-3.5">
                <p className="text-xs text-stone-600">Total Cost</p>
                <p className="mt-1 text-lg font-bold text-[#751d2b]">
                  {formatCurrency(summaries.purchases.totalAmount)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {recentPurchases.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-sm border-t border-stone-100 pt-3"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-stone-800 truncate">
                      {p.material}
                    </p>

                    <p className="text-xs text-stone-400">
                      {p.supplier} • {formatQuantity(p.quantity)}
                    </p>
                  </div>

                  <span className="font-semibold text-stone-800 shrink-0">
                    {formatCurrency(p.amount)}
                  </span>
                </div>
              ))}

              {recentPurchases.length === 0 && (
                <p className="text-sm text-stone-400 text-center py-3">
                  No purchase entries yet.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-bold text-lg text-stone-800">
                  Expense Overview
                </h3>

                <p className="text-xs text-stone-400">
                  Category-wise operational expenses
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("Expenses")}
                className="text-xs font-semibold text-[#8B3035] hover:underline flex items-center gap-1"
              >
                View Expenses <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-stone-50 p-4 mb-5">
              <div>
                <p className="text-xs text-stone-500">
                  Total Recorded Expenses
                </p>

                <p className="text-xl font-bold text-stone-800 mt-1">
                  {formatCurrency(summaries.expenses.totalAmount)}
                </p>
              </div>

              <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-orange-100 text-orange-800">
                {summaries.expenses.count} Entries
              </span>
            </div>

            <div className="space-y-3.5">
              {summaries.expenses.byCategory.slice(0, 4).map((cat) => (
                <div key={cat.category}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-stone-700">
                      {cat.category} ({cat.count})
                    </span>

                    <span className="font-semibold text-stone-800">
                      {formatCurrency(cat.amount)} ({cat.percentage}%)
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#8B3035]"
                      style={{
                        width: `${Math.min(100, cat.percentage)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}

              {summaries.expenses.byCategory.length === 0 && (
                <p className="text-sm text-stone-400 text-center py-4">
                  No expenses recorded yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-bold text-lg text-stone-800">
              Recent Transactions
            </h3>

            <p className="text-xs text-stone-400">
              Latest sales, purchases, and expenses
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("Reports")}
            className="text-sm text-[#8B3035] hover:text-[#521C20] font-semibold flex items-center gap-1"
          >
            View Reports <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[620px]">
            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-6 py-4 font-medium">Party / Category</th>
                <th className="px-6 py-4 font-medium">Details</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              {recentTransactions.map((item) => {
                const targetPage =
                  item.type === "Sale"
                    ? "Sales"
                    : item.type === "Purchase"
                      ? "Purchases"
                      : "Expenses";

                return (
                  <tr
                    key={item.key}
                    onClick={() => onNavigate(targetPage)}
                    className="border-t border-stone-100 text-sm hover:bg-stone-50/80 cursor-pointer transition"
                  >
                    <td className="px-6 py-4 font-medium text-stone-800">
                      {item.name}
                    </td>

                    <td className="px-6 py-4 text-stone-500">
                      {item.detail}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          item.type === "Sale"
                            ? "bg-green-50 text-green-700"
                            : item.type === "Purchase"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-red-50 text-red-600"
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-stone-500">
                      {formatDisplayDate(item.date)}
                    </td>

                    <td className="px-6 py-4 font-semibold text-stone-800 text-right">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                );
              })}

              {recentTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-10 text-center text-sm text-stone-400"
                  >
                    No recent transactions recorded.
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
  const { stock, purchases, sales, employees, expenses, summaries } =
    useBusinessData();

  const { token, login, logout } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddTarget, setQuickAddTarget] = useState(null);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const alertsRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
  const handleAuthRequired = () => {
    setLoginError("Please login as Owner to make changes.");
    setLoginOpen(true);
  };

  window.addEventListener("lonkar:auth-required", handleAuthRequired);

  return () => {
    window.removeEventListener(
      "lonkar:auth-required",
      handleAuthRequired
    );
  };
}, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target)) {
        setAlertsOpen(false);
      }

      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navigateTo = (page) => {
    setQuickAddTarget(null);
    setActivePage(page);
    setSidebarOpen(false);
  };

  const handleQuickAdd = (moduleName) => {
    if (!token) {
      setLoginError("Please login as Owner to add a new entry.");
      setLoginOpen(true);
      return;
    }

    setQuickAddTarget({
      module: moduleName,
      nonce: Date.now(),
    });

    setActivePage(moduleName);
    setSidebarOpen(false);
  };

  const handleOwnerLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      await login(email.trim(), password);
      setPassword("");
      setLoginOpen(false);
      setLoginError("");
    } catch (error) {
      setLoginError(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please check your details."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleOwnerLogout = () => {
    logout();
    setQuickAddTarget(null);
    setLoginOpen(false);
  };

  const globalResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();

    if (!q) return [];

    const results = [];

    stock.forEach((item) => {
      if (item.name.toLowerCase().includes(q)) {
        results.push({
          key: `st-${item.id}`,
          title: item.name,
          subtitle: `Stock • ${formatQuantity(item.quantity)}`,
          page: "Stock",
        });
      }
    });

    sales.forEach((item) => {
      if (
        item.customer.toLowerCase().includes(q) ||
        item.product.toLowerCase().includes(q)
      ) {
        results.push({
          key: `sa-${item.id}`,
          title: `${item.customer} — ${item.product}`,
          subtitle: `Sale • ${formatCurrency(item.amount)}`,
          page: "Sales",
        });
      }
    });

    purchases.forEach((item) => {
      if (
        item.supplier.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q)
      ) {
        results.push({
          key: `pu-${item.id}`,
          title: `${item.supplier} — ${item.material}`,
          subtitle: `Purchase • ${formatCurrency(item.amount)}`,
          page: "Purchases",
        });
      }
    });

    employees.forEach((emp) => {
      if (
        emp.name.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.mobile.includes(q)
      ) {
        results.push({
          key: `em-${emp.id}`,
          title: emp.name,
          subtitle: `Employee • ${emp.role}`,
          page: "Employees",
        });
      }
    });

    expenses.forEach((exp) => {
      if (
        exp.category.toLowerCase().includes(q) ||
        (exp.description || "").toLowerCase().includes(q)
      ) {
        results.push({
          key: `ex-${exp.id}`,
          title: exp.category,
          subtitle: `Expense • ${formatCurrency(exp.amount)}`,
          page: "Expenses",
        });
      }
    });

    return results.slice(0, 8);
  }, [globalSearch, stock, sales, purchases, employees, expenses]);

  return (
    <div className="min-h-screen w-full bg-[#F1EFEC] p-3 sm:p-4 lg:p-5 flex gap-4 text-stone-800 print:p-0 print:bg-white">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden print:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-3 left-3 z-50 h-[calc(100vh-1.5rem)] w-[min(280px,85vw)] rounded-2xl overflow-hidden bg-[#521C20] text-white flex flex-col transition-transform duration-300 shrink-0 print:hidden ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-[120%]"
        } lg:sticky lg:top-5 lg:left-auto lg:translate-x-0 lg:w-[250px] lg:h-[calc(100vh-2.5rem)] lg:self-start`}
      >
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-400 rounded-xl flex items-center justify-center text-[#521C20] font-bold text-xl">
                L
              </div>

              <div className="space-y-1">
                <h1 className="font-bold text-lg tracking-wide">LONKAR</h1>
                <p className="text-xs text-orange-200 tracking-widest">
                  MASALE
                </p>
              </div>
            </div>

            <button
              type="button"
              className="lg:hidden p-2 rounded-lg hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <p className="text-xs text-white/50 mt-5">
            Business Management System
          </p>
        </div>

        <div className="px-4 py-6 flex-1 overflow-y-auto">
          <p className="text-[10px] text-white/40 uppercase tracking-widest px-3 mb-4">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => navigateTo(item.name)}
                  className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm transition ${
                    active
                      ? "bg-orange-400 text-[#521C20] font-semibold shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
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
            <p className="text-xs text-white/50">
              MIDC, Parbhani 431401
            </p>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 min-h-[calc(100vh-2rem)] rounded-2xl overflow-hidden bg-[#F8F7F5] shadow-sm print:shadow-none print:bg-white print:rounded-none">
        <header className="bg-white border-b border-stone-100 px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between sticky top-0 z-30 gap-3 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg hover:bg-stone-100"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0 space-y-1">
              <h2 className="font-bold text-base sm:text-lg truncate">
                {activePage}
              </h2>

              <p className="text-[10px] sm:text-xs text-stone-400 truncate">
                Lonkar Masale / {activePage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block" ref={searchRef}>
              <div className="flex items-center bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus-within:border-[#8B3035]">
                <Search size={17} className="text-stone-400 shrink-0" />

                <input
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search records..."
                  className="bg-transparent outline-none text-sm pl-2 w-40 lg:w-52"
                />

                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => setGlobalSearch("")}
                    className="text-stone-400 hover:text-stone-600"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {searchFocused && globalSearch.trim() !== "" && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl z-50">
                  {globalResults.length > 0 ? (
                    globalResults.map((res) => (
                      <button
                        key={res.key}
                        type="button"
                        onClick={() => {
                          navigateTo(res.page);
                          setSearchFocused(false);
                          setGlobalSearch("");
                        }}
                        className="w-full text-left rounded-xl px-3 py-2.5 hover:bg-stone-50 transition"
                      >
                        <p className="text-sm font-medium text-stone-800 truncate">
                          {res.title}
                        </p>

                        <p className="text-xs text-stone-400">
                          {res.subtitle}
                        </p>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-4 text-center text-xs text-stone-400">
                      No matching records found.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setLoginError("");
                setLoginOpen(true);
              }}
              className={`px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition ${
                token
                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                  : "bg-[#8B3035] text-white hover:bg-[#702329]"
              }`}
            >
              {token ? <LogOut size={16} /> : <LogIn size={16} />}
              <span className="hidden sm:inline">
                {token ? "Owner Logout" : "Owner Login"}
              </span>
              <span className="sm:hidden">
                {token ? "Logout" : "Login"}
              </span>
            </button>

            {token && (
              <div
                className="w-9 h-9 rounded-full bg-[#521C20] text-white flex items-center justify-center font-bold text-sm shrink-0"
                title="Owner — Tirumala Industries"
              >
                O
              </div>
            )}
          </div>
        </header>

        <div className="w-full max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 lg:py-9 space-y-7 print:p-0 print:max-w-none">
          {activePage === "Dashboard" ? (
            <Dashboard
              onNavigate={navigateTo}
              onQuickAdd={handleQuickAdd}
            />
          ) : activePage === "Stock" ? (
            <Stock
              key={
                quickAddTarget?.module === "Stock"
                  ? quickAddTarget.nonce
                  : "Stock"
              }
              initialOpenAdd={quickAddTarget?.module === "Stock"}
            />
          ) : activePage === "Purchases" ? (
            <Purchases
              key={
                quickAddTarget?.module === "Purchases"
                  ? quickAddTarget.nonce
                  : "Purchases"
              }
              initialOpenAdd={quickAddTarget?.module === "Purchases"}
            />
          ) : activePage === "Sales" ? (
            <Sales
              key={
                quickAddTarget?.module === "Sales"
                  ? quickAddTarget.nonce
                  : "Sales"
              }
              initialOpenAdd={quickAddTarget?.module === "Sales"}
            />
          ) : activePage === "Employees" ? (
            <Employees />
          ) : activePage === "Expenses" ? (
            <Expenses
              key={
                quickAddTarget?.module === "Expenses"
                  ? quickAddTarget.nonce
                  : "Expenses"
              }
              initialOpenAdd={quickAddTarget?.module === "Expenses"}
            />
          ) : activePage === "Reports" ? (
            <Reports />
          ) : null}

          <p className="text-center text-xs text-stone-400 pt-4 pb-2 border-t border-stone-100 print:border-stone-300">
            © 2026 Lonkar Masale | Tirumala Industries, Parbhani
          </p>
        </div>
      </main>

      {loginOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-stone-800">
                  {token ? "Owner Session" : "Owner Login"}
                </h2>

                <p className="text-sm text-stone-500 mt-1">
                  Lonkar Masale Business Management
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
                aria-label="Close login"
              >
                <X size={20} />
              </button>
            </div>

            {token ? (
              <div>
                <p className="text-sm text-stone-600 mb-6">
                  Owner is currently logged in. You can safely log out.
                </p>

                <button
                  type="button"
                  onClick={handleOwnerLogout}
                  className="w-full rounded-xl bg-[#8B3035] hover:bg-[#702329] text-white py-3 font-semibold flex items-center justify-center gap-2"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            ) : (
              <form onSubmit={handleOwnerLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">
                    Owner Email
                  </label>

                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter owner email"
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-[#8B3035] focus:ring-2 focus:ring-[#8B3035]/10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">
                    Password
                  </label>

                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter owner password"
                    className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-[#8B3035] focus:ring-2 focus:ring-[#8B3035]/10"
                  />
                </div>

                {loginError && (
                  <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full rounded-xl bg-[#8B3035] hover:bg-[#702329] disabled:opacity-60 text-white py-3 font-semibold"
                >
                  {loginLoading ? "Signing in..." : "Login as Owner"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <ToastBanner />
    </div>
  );
}
