import { useMemo, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  IndianRupee,
  CalendarDays,
  Printer,
  BarChart3,
  Package,
  AlertTriangle,
  Users,
  ShoppingBag,
  Wallet,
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
import { useBusinessData } from "../context/BusinessDataContext";
import {
  calculateExpensesSummary,
  calculatePurchasesSummary,
  calculateSalesSummary,
  filterRecordsByPeriod,
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  formatQuantity,
  getCurrentMonthKey,
  getDailyBreakdown,
  getMonthlyPerformanceSeries,
  getTodayISO,
  isLowStockItem,
} from "../utils/businessCalculations";

const REPORT_TABS = [
  { id: "summary", label: "Business Summary" },
  { id: "sales", label: "Sales Report" },
  { id: "purchases", label: "Purchase Report" },
  { id: "expenses", label: "Expense Report" },
  { id: "stock", label: "Stock Report" },
  { id: "employees", label: "Employee Summary" },
];

export default function Reports() {
  const { stock, purchases, sales, employees, expenses, summaries } =
    useBusinessData();

  const [activeTab, setActiveTab] = useState("summary");
  const [filterMode, setFilterMode] = useState("month");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey);
  const [startDate, setStartDate] = useState(() => {
    const today = getTodayISO();
    return `${today.slice(0, 7)}-01`;
  });
  const [endDate, setEndDate] = useState(getTodayISO);

  const periodConfig = useMemo(
    () => ({
      mode: filterMode,
      month: selectedMonth,
      startDate,
      endDate,
    }),
    [filterMode, selectedMonth, startDate, endDate]
  );

  const filteredSales = useMemo(
    () =>
      filterRecordsByPeriod(sales, periodConfig).sort((a, b) =>
        String(b.date).localeCompare(String(a.date))
      ),
    [sales, periodConfig]
  );

  const filteredPurchases = useMemo(
    () =>
      filterRecordsByPeriod(purchases, periodConfig).sort((a, b) =>
        String(b.date).localeCompare(String(a.date))
      ),
    [purchases, periodConfig]
  );

  const filteredExpenses = useMemo(
    () =>
      filterRecordsByPeriod(expenses, periodConfig).sort((a, b) =>
        String(b.date).localeCompare(String(a.date))
      ),
    [expenses, periodConfig]
  );

  const salesSummary = useMemo(
    () => calculateSalesSummary(filteredSales),
    [filteredSales]
  );

  const purchasesSummary = useMemo(
    () => calculatePurchasesSummary(filteredPurchases),
    [filteredPurchases]
  );

  const expensesSummary = useMemo(
    () => calculateExpensesSummary(filteredExpenses),
    [filteredExpenses]
  );

  const netAmount =
    salesSummary.totalAmount -
    purchasesSummary.totalAmount -
    expensesSummary.totalAmount;

  const dailyRows = useMemo(
    () =>
      getDailyBreakdown({
        sales: filteredSales,
        purchases: filteredPurchases,
        expenses: filteredExpenses,
      }),
    [filteredSales, filteredPurchases, filteredExpenses]
  );

  const chartSeries = useMemo(() => {
    if (filterMode === "all") {
      return getMonthlyPerformanceSeries({ sales, purchases, expenses }, "all");
    }
    return [...dailyRows]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((row) => ({
        label: formatDisplayDate(row.date),
        sales: row.sales,
        purchases: row.purchases,
        expenses: row.expenses,
      }));
  }, [filterMode, dailyRows, sales, purchases, expenses]);

  const periodLabel = useMemo(() => {
    if (filterMode === "month") return formatMonthLabel(selectedMonth);
    if (filterMode === "range") {
      return `${formatDisplayDate(startDate)} to ${formatDisplayDate(endDate)}`;
    }
    return "All Recorded Periods";
  }, [filterMode, selectedMonth, startDate, endDate]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-6">
      {/* Print Header */}
      <div className="hidden print:block border-b border-stone-300 pb-4 mb-4">
        <h1 className="text-xl font-bold text-stone-900">
          Lonkar Masale — Tirumala Industries
        </h1>
        <p className="text-sm text-stone-600">
          {REPORT_TABS.find((t) => t.id === activeTab)?.label} • Period:{" "}
          {periodLabel} • Printed on {formatDisplayDate(getTodayISO())}
        </p>
      </div>

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Reports</h1>
          <p className="mt-1 text-sm text-stone-500">
            Live business reports calculated from shared application data.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#751d2b] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5f1723]"
        >
          <Printer size={18} />
          Print Report
        </button>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {REPORT_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#751d2b] text-white shadow-sm"
                  : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Period Filter Bar (applies to transaction reports) */}
      {activeTab !== "stock" && activeTab !== "employees" && (
        <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between print:hidden">
          <div>
            <h2 className="font-semibold text-stone-800">Report Period Filter</h2>
            <p className="mt-1 text-xs text-stone-500">
              Showing data for: <span className="font-medium">{periodLabel}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
              aria-label="Report filter mode"
              className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-stone-700 outline-none focus:border-[#751d2b]"
            >
              <option value="month">Monthly Filter</option>
              <option value="range">Date-wise Range</option>
              <option value="all">All Time</option>
            </select>

            {filterMode === "month" && (
              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  aria-label="Select report month"
                  className="w-full sm:w-48 rounded-xl border border-stone-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#751d2b]"
                />
              </div>
            )}

            {filterMode === "range" && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  aria-label="From date"
                  className="rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-[#751d2b]"
                />
                <span className="text-xs text-stone-400 text-center">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  aria-label="To date"
                  className="rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-[#751d2b]"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* BUSINESS SUMMARY TAB */}
      {activeTab === "summary" && (
        <div className="space-y-6">
          {/* Primary Financial KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-stone-500">Total Sales</p>
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <TrendingUp size={21} />
                </div>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-stone-800">
                {formatCurrency(salesSummary.totalAmount)}
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                {salesSummary.count} entries •{" "}
                {formatQuantity(salesSummary.totalQuantity)}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-stone-500">Total Purchases</p>
                <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                  <ShoppingCart size={21} />
                </div>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-stone-800">
                {formatCurrency(purchasesSummary.totalAmount)}
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                {purchasesSummary.count} entries •{" "}
                {formatQuantity(purchasesSummary.totalQuantity)}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-stone-500">Total Expenses</p>
                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <TrendingDown size={21} />
                </div>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-stone-800">
                {formatCurrency(expensesSummary.totalAmount)}
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                {expensesSummary.count} entries
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-stone-500">Net Amount</p>
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <IndianRupee size={21} />
                </div>
              </div>
              <h2
                className={`mt-3 text-2xl font-bold ${
                  netAmount >= 0 ? "text-green-700" : "text-red-600"
                }`}
              >
                {formatCurrency(netAmount)}
              </h2>
              <p className="mt-1 text-xs text-stone-400">
                Sales − Purchases − Expenses
              </p>
            </div>
          </div>

          {/* Stock & Employee Snapshot */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-stone-500">Available Stock</p>
                <p className="mt-1 text-xl font-bold text-stone-800">
                  {formatQuantity(summaries.stock.totalQuantity)}
                </p>
                <p className="text-xs text-stone-400 mt-0.5">
                  Across {summaries.stock.totalItems} items
                </p>
              </div>
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Package size={21} />
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-stone-500">Low Stock Items</p>
                <p className="mt-1 text-xl font-bold text-red-600">
                  {summaries.stock.lowStockCount}
                </p>
                <p className="text-xs text-stone-400 mt-0.5">
                  {summaries.stock.lowStockCount > 0
                    ? summaries.stock.lowStockItems
                        .map((i) => i.name)
                        .join(", ")
                    : "All items healthy"}
                </p>
              </div>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <AlertTriangle size={21} />
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-stone-500">Employees & Payroll</p>
                <p className="mt-1 text-xl font-bold text-stone-800">
                  {summaries.employees.totalEmployees} Staff
                </p>
                <p className="text-xs text-stone-400 mt-0.5">
                  Monthly salary:{" "}
                  {formatCurrency(summaries.employees.totalMonthlySalary)}
                </p>
              </div>
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Users size={21} />
              </div>
            </div>
          </div>

          {/* Business Performance Chart + Financial Breakdown */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2 rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                  <BarChart3 size={21} />
                </div>
                <div>
                  <h2 className="font-semibold text-stone-800">
                    Business Performance Chart
                  </h2>
                  <p className="text-xs text-stone-500">
                    {filterMode === "all"
                      ? "Monthly Sales, Purchases & Expenses"
                      : `Daily breakdown for ${periodLabel}`}
                  </p>
                </div>
              </div>

              <div className="h-[270px] w-full min-w-0">
                {chartSeries.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartSeries}
                      margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#F0EEEB"
                      />
                      <XAxis
                        dataKey={filterMode === "all" ? "month" : "label"}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#78716C" }}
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
                      <Tooltip formatter={(v) => formatCurrency(v)} />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        dataKey="sales"
                        name="Sales"
                        fill="#8B3035"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={32}
                      />
                      <Bar
                        dataKey="purchases"
                        name="Purchases"
                        fill="#EA580C"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={32}
                      />
                      <Bar
                        dataKey="expenses"
                        name="Expenses"
                        fill="#D97706"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={32}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-stone-400">
                    No transactions in the selected period.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-5">
                <h2 className="font-semibold text-stone-800">
                  Financial Summary
                </h2>
                <p className="mt-1 text-xs text-stone-500">{periodLabel}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
                  <span className="text-sm text-stone-600">Total Sales</span>
                  <span className="font-semibold text-green-700">
                    + {formatCurrency(salesSummary.totalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
                  <span className="text-sm text-stone-600">Total Purchases</span>
                  <span className="font-semibold text-orange-700">
                    - {formatCurrency(purchasesSummary.totalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
                  <span className="text-sm text-stone-600">Total Expenses</span>
                  <span className="font-semibold text-red-600">
                    - {formatCurrency(expensesSummary.totalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="font-semibold text-stone-800">
                    Net Amount
                  </span>
                  <span
                    className={`text-xl font-bold ${
                      netAmount >= 0 ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {formatCurrency(netAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Transaction Summary Table */}
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 p-5">
              <h2 className="font-semibold text-stone-800">
                Daily Transaction Summary
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Date-wise sales, purchases, and expenses for {periodLabel}.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-stone-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Sales</th>
                    <th className="px-5 py-4">Purchases</th>
                    <th className="px-5 py-4">Expenses</th>
                    <th className="px-5 py-4">Net Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {dailyRows.map((row) => (
                    <tr key={row.date} className="hover:bg-stone-50">
                      <td className="px-5 py-4 text-sm font-medium text-stone-700">
                        {formatDisplayDate(row.date)}
                      </td>
                      <td className="px-5 py-4 text-sm text-green-700">
                        {formatCurrency(row.sales)}
                      </td>
                      <td className="px-5 py-4 text-sm text-orange-700">
                        {formatCurrency(row.purchases)}
                      </td>
                      <td className="px-5 py-4 text-sm text-red-600">
                        {formatCurrency(row.expenses)}
                      </td>
                      <td
                        className={`px-5 py-4 text-sm font-semibold ${
                          row.net >= 0 ? "text-green-700" : "text-red-600"
                        }`}
                      >
                        {formatCurrency(row.net)}
                      </td>
                    </tr>
                  ))}
                  {dailyRows.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-12 text-center text-sm text-stone-500"
                      >
                        No transactions found for {periodLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SALES REPORT TAB */}
      {activeTab === "sales" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Sales Entries</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {salesSummary.count}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Quantity Sold</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {formatQuantity(salesSummary.totalQuantity)}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Sales Amount</p>
              <p className="mt-2 text-2xl font-bold text-green-700">
                {formatCurrency(salesSummary.totalAmount)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 p-5 flex items-center gap-3">
              <ShoppingBag size={20} className="text-[#751d2b]" />
              <div>
                <h2 className="font-semibold text-stone-800">Sales Report</h2>
                <p className="text-xs text-stone-500">{periodLabel}</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Quantity (KG)</th>
                    <th className="px-5 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filteredSales.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4 text-stone-500">
                        {formatDisplayDate(item.date)}
                      </td>
                      <td className="px-5 py-4 font-medium text-stone-800">
                        {item.customer}
                      </td>
                      <td className="px-5 py-4 text-stone-600">
                        {item.product}
                      </td>
                      <td className="px-5 py-4 text-stone-700">
                        {formatQuantity(item.quantity)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-stone-800 text-right">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                  {filteredSales.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-10 text-center text-stone-400"
                      >
                        No sales records for {periodLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PURCHASE REPORT TAB */}
      {activeTab === "purchases" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Purchase Entries</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {purchasesSummary.count}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Quantity Purchased</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {formatQuantity(purchasesSummary.totalQuantity)}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Purchase Amount</p>
              <p className="mt-2 text-2xl font-bold text-orange-700">
                {formatCurrency(purchasesSummary.totalAmount)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 p-5 flex items-center gap-3">
              <ShoppingCart size={20} className="text-[#751d2b]" />
              <div>
                <h2 className="font-semibold text-stone-800">Purchase Report</h2>
                <p className="text-xs text-stone-500">{periodLabel}</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Supplier</th>
                    <th className="px-5 py-4">Material</th>
                    <th className="px-5 py-4">Quantity (KG)</th>
                    <th className="px-5 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filteredPurchases.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4 text-stone-500">
                        {formatDisplayDate(item.date)}
                      </td>
                      <td className="px-5 py-4 font-medium text-stone-800">
                        {item.supplier}
                      </td>
                      <td className="px-5 py-4 text-stone-600">
                        {item.material}
                      </td>
                      <td className="px-5 py-4 text-stone-700">
                        {formatQuantity(item.quantity)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-stone-800 text-right">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                  {filteredPurchases.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-10 text-center text-stone-400"
                      >
                        No purchase records for {periodLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EXPENSE REPORT TAB */}
      {activeTab === "expenses" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Expense Entries</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {expensesSummary.count}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Categories Used</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {expensesSummary.byCategory.length}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Expenses</p>
              <p className="mt-2 text-2xl font-bold text-red-600">
                {formatCurrency(expensesSummary.totalAmount)}
              </p>
            </div>
          </div>

          {expensesSummary.byCategory.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <h3 className="font-semibold text-stone-800 mb-4">
                Category-wise Breakdown ({periodLabel})
              </h3>
              <div className="space-y-3">
                {expensesSummary.byCategory.map((cat) => (
                  <div key={cat.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-stone-700">
                        {cat.category} ({cat.count})
                      </span>
                      <span className="font-semibold text-stone-800">
                        {formatCurrency(cat.amount)} ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#8B3035]"
                        style={{ width: `${Math.min(100, cat.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 p-5 flex items-center gap-3">
              <Wallet size={20} className="text-[#751d2b]" />
              <div>
                <h2 className="font-semibold text-stone-800">Expense Report</h2>
                <p className="text-xs text-stone-500">{periodLabel}</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {filteredExpenses.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4 text-stone-500">
                        {formatDisplayDate(item.date)}
                      </td>
                      <td className="px-5 py-4 font-medium text-stone-800">
                        {item.category}
                      </td>
                      <td className="px-5 py-4 text-stone-600">
                        {item.description || "-"}
                      </td>
                      <td className="px-5 py-4 font-semibold text-stone-800 text-right">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                  {filteredExpenses.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-5 py-10 text-center text-stone-400"
                      >
                        No expense records for {periodLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* STOCK REPORT TAB */}
      {activeTab === "stock" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Stock Items</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {summaries.stock.totalItems}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Available Stock</p>
              <p className="mt-2 text-2xl font-bold text-green-700">
                {formatQuantity(summaries.stock.totalQuantity)}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Low Stock Items</p>
              <p className="mt-2 text-2xl font-bold text-red-600">
                {summaries.stock.lowStockCount}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 p-5 flex items-center gap-3">
              <Package size={20} className="text-[#751d2b]" />
              <div>
                <h2 className="font-semibold text-stone-800">Stock Report</h2>
                <p className="text-xs text-stone-500">
                  Current inventory levels and low stock alerts
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-5 py-4">Material Name</th>
                    <th className="px-5 py-4">Available (KG)</th>
                    <th className="px-5 py-4">Minimum Level (KG)</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {stock.map((item) => {
                    const low = isLowStockItem(item);
                    return (
                      <tr key={item.id}>
                        <td className="px-5 py-4 font-medium text-stone-800">
                          {item.name}
                        </td>
                        <td className="px-5 py-4 text-stone-700 font-medium">
                          {formatQuantity(item.quantity)}
                        </td>
                        <td className="px-5 py-4 text-stone-500">
                          {formatQuantity(item.minStock)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                              low
                                ? "bg-red-50 text-red-600"
                                : "bg-green-50 text-green-600"
                            }`}
                          >
                            {low ? "Low Stock" : "In Stock"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {stock.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-5 py-10 text-center text-stone-400"
                      >
                        No stock items recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EMPLOYEE SUMMARY TAB */}
      {activeTab === "employees" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Employees</p>
              <p className="mt-2 text-2xl font-bold text-stone-800">
                {summaries.employees.totalEmployees}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm text-stone-500">Total Monthly Salary</p>
              <p className="mt-2 text-2xl font-bold text-[#751d2b]">
                {formatCurrency(summaries.employees.totalMonthlySalary)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-100 p-5 flex items-center gap-3">
              <Users size={20} className="text-[#751d2b]" />
              <div>
                <h2 className="font-semibold text-stone-800">
                  Employee Summary
                </h2>
                <p className="text-xs text-stone-500">
                  Current workforce and monthly salary overview
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Mobile</th>
                    <th className="px-5 py-4">Job Role</th>
                    <th className="px-5 py-4">Joining Date</th>
                    <th className="px-5 py-4 text-right">Monthly Salary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="px-5 py-4 font-medium text-stone-800">
                        {emp.name}
                      </td>
                      <td className="px-5 py-4 text-stone-600">{emp.mobile}</td>
                      <td className="px-5 py-4 text-stone-600">{emp.role}</td>
                      <td className="px-5 py-4 text-stone-500">
                        {formatDisplayDate(emp.joiningDate)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-stone-800 text-right">
                        {formatCurrency(emp.salary)}
                      </td>
                    </tr>
                  ))}
                  {employees.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-10 text-center text-stone-400"
                      >
                        No employees recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
