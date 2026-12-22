
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  IndianRupee,
  Pencil,
  Trash2,
  X,
  Wallet,
  Layers,
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";
import ConfirmModal from "../components/ConfirmModal";
import {
  EXPENSE_CATEGORIES,
  calculateExpensesSummary,
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getMonthKey,
  getTodayISO,
} from "../utils/businessCalculations";

const createEmptyForm = () => ({
  category: "",
  description: "",
  amount: "",
  date: getTodayISO(),
});

export default function Expenses({ initialOpenAdd = false }) {
  const {
    expenses,
    summaries,
    addExpense,
    updateExpense,
    deleteExpense,
    showToast,
  } = useBusinessData();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [showForm, setShowForm] = useState(initialOpenAdd);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const availableMonths = useMemo(() => {
    const months = new Set(
      expenses.map((item) => getMonthKey(item.date)).filter(Boolean)
    );
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return expenses
      .filter((item) => {
        if (categoryFilter !== "all" && item.category !== categoryFilter) {
          return false;
        }

        if (monthFilter !== "all" && getMonthKey(item.date) !== monthFilter) {
          return false;
        }

        if (!query) return true;

        return `${item.category} ${item.description || ""} ${item.date}`
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [expenses, search, categoryFilter, monthFilter]);

  const filteredSummary = useMemo(
    () => calculateExpensesSummary(filteredExpenses),
    [filteredExpenses]
  );

  const openAdd = () => {
    setEditId(null);
    setForm(createEmptyForm());
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setForm({
      category: item.category || "",
      description: item.description || "",
      amount: String(item.amount || ""),
      date: item.date || getTodayISO(),
    });
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const category = form.category.trim();
    const description = form.description.trim();
    const amount = Number(form.amount);

    if (!category) {
      setFormError("Please select an expense category.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Amount must be greater than ₹0.");
      return;
    }

    if (!form.date) {
      setFormError("Expense date is required.");
      return;
    }

    const payload = {
      category,
      description,
      amount,
      date: form.date,
    };

    try {
      setSaving(true);

      if (editId) {
        await updateExpense(editId, payload);
        showToast(`Updated ${category} expense.`);
      } else {
        await addExpense(payload);
        showToast(`Added ${category} expense (${formatCurrency(amount)}).`);
      }

      setShowForm(false);
      setEditId(null);
      setForm(createEmptyForm());
      setFormError("");
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Unable to save expense. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    try {
      setDeleting(true);
      await deleteExpense(deleteTarget.id);
      showToast(`Deleted ${deleteTarget.category} expense.`);
      setDeleteTarget(null);
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete expense.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Expenses Management
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Track and categorize your daily business expenses.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium shadow-sm transition"
        >
          <Plus size={18} />
          Add Expense
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total Expenses</p>
            <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
              <Wallet size={21} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-stone-800 mt-3">
            {formatCurrency(summaries.expenses.totalAmount)}
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Expense Entries</p>
            <div className="rounded-xl bg-green-50 p-2.5 text-green-600">
              <IndianRupee size={21} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-stone-800 mt-3">
            {summaries.expenses.count}
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Active Categories</p>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <Layers size={21} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-stone-800 mt-3">
            {summaries.expenses.byCategory.length}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-bold text-stone-800">
              Category-wise Expense Summary
            </h3>
            <p className="text-xs text-stone-400">
              Click any category to filter expense history
            </p>
          </div>

          {categoryFilter !== "all" && (
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className="text-xs font-semibold text-[#8B3035] hover:underline"
            >
              Show All Categories
            </button>
          )}
        </div>

        {summaries.expenses.byCategory.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {summaries.expenses.byCategory.map((cat) => {
              const isSelected = categoryFilter === cat.category;

              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() =>
                    setCategoryFilter(isSelected ? "all" : cat.category)
                  }
                  className={`text-left rounded-xl border p-4 transition ${
                    isSelected
                      ? "border-[#8B3035] bg-orange-50/60"
                      : "border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-stone-700">
                      {cat.category}
                    </span>
                    <span>{cat.percentage}%</span>
                  </div>
                  <p className="mt-2 text-lg font-bold text-stone-800">
                    {formatCurrency(cat.amount)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-400">
                    {cat.count} {cat.count === 1 ? "entry" : "entries"}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-stone-400 py-3">
            No expenses recorded yet.
          </p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100">
          <div>
            <h3 className="font-bold text-stone-800">Expense History</h3>
            <p className="text-xs text-stone-500 mt-1">
              Showing {filteredSummary.count} record(s) •{" "}
              {formatCurrency(filteredSummary.totalAmount)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter expenses by category"
              className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-700 outline-none focus:border-[#8B3035]"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter expenses by month"
              className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-700 outline-none focus:border-[#8B3035]"
            >
              <option value="all">All Months</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 w-full sm:w-52 focus-within:border-[#8B3035]">
              <Search size={17} className="text-stone-400 shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search expenses..."
                className="bg-transparent outline-none text-sm w-full"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Description</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredExpenses.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-stone-100 text-sm hover:bg-stone-50"
                >
                  <td className="px-5 py-4 font-medium text-stone-800">
                    {item.category}
                  </td>
                  <td className="px-5 py-4 text-stone-500">
                    {item.description || "-"}
                  </td>
                  <td className="px-5 py-4 font-semibold text-stone-800">
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="px-5 py-4 text-stone-500">
                    {formatDisplayDate(item.date)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        aria-label={`Edit ${item.category} expense`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${item.category} expense`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-stone-400 text-sm">
                    No expense records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-5 sm:p-6 my-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-stone-800">
                {editId ? "Edit Expense" : "Add New Expense"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Expense Category *
                </label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => {
                    setForm({ ...form, category: e.target.value });
                    if (formError) setFormError("");
                  }}
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                >
                  <option value="">Select category</option>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Description
                </label>
                <input
                  value={form.description}
                  onChange={(e) => {
                    setForm({ ...form, description: e.target.value });
                    if (formError) setFormError("");
                  }}
                  placeholder="Enter expense details"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Amount (₹) *
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => {
                    setForm({ ...form, amount: e.target.value });
                    if (formError) setFormError("");
                  }}
                  placeholder="Enter amount"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Expense Date *
                </label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => {
                    setForm({ ...form, date: e.target.value });
                    if (formError) setFormError("");
                  }}
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-stone-200 rounded-xl py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#8B3035] hover:bg-[#702329] disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium"
                >
                  {saving
                    ? "Saving..."
                    : editId
                    ? "Update Expense"
                    : "Save Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Expense"
        message={
          deleteTarget
            ? `Are you sure you want to delete this ${deleteTarget.category} expense (${formatCurrency(deleteTarget.amount)})?`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
