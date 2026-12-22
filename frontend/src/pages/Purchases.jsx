
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  ShoppingCart,
  IndianRupee,
  Pencil,
  Trash2,
  X,
  CalendarDays,
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

const getEmptyForm = () => ({
  supplier: "",
  material: "",
  quantity: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
});

export default function Purchases() {
  const {
    purchases = [],
    addPurchase,
    updatePurchase,
    deletePurchase,
    showToast,
  } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(getEmptyForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const totalAmount = useMemo(
    () =>
      purchases.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      ),
    [purchases]
  );

  const totalQuantity = useMemo(
    () =>
      purchases.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      ),
    [purchases]
  );

  const filteredPurchases = purchases.filter((item) =>
    `${item.supplier || ""} ${item.material || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditId(null);
    setForm(getEmptyForm());
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);

    setForm({
      supplier: item.supplier || "",
      material: item.material || "",
      quantity: String(item.quantity ?? ""),
      amount: String(item.amount ?? ""),
      date: item.date || new Date().toISOString().slice(0, 10),
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditId(null);
    setForm(getEmptyForm());
  };

  // Save purchase through backend API.
  // Backend controller handles stock adjustment automatically.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const supplier = form.supplier.trim();
    const material = form.material.trim();
    const purchasedQty = Number(form.quantity);
    const amount = Number(form.amount);

    if (!supplier || !material || !form.date) {
      showToast?.("Please fill all required fields.", "error");
      return;
    }

    if (
      !Number.isFinite(purchasedQty) ||
      purchasedQty <= 0 ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      showToast?.(
        "Please enter valid purchase quantity and amount.",
        "error"
      );
      return;
    }

    const purchaseData = {
      supplier,
      material,
      quantity: purchasedQty,
      amount,
      date: form.date,
    };

    try {
      setSaving(true);

      if (editId !== null) {
        await updatePurchase(editId, purchaseData);
        showToast?.("Purchase updated successfully.");
      } else {
        await addPurchase(purchaseData);
        showToast?.("Purchase saved successfully.");
      }

      setShowForm(false);
      setEditId(null);
      setForm(getEmptyForm());
    } catch (error) {
      console.error("Purchase save error:", error);

      showToast?.(
        error.response?.data?.message ||
          "Failed to save purchase. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete purchase through backend API.
  // Backend controller handles stock adjustment automatically.
  const handleDeletePurchase = async (id) => {
    if (deletingId !== null) return;

    if (
      !window.confirm(
        "Are you sure you want to delete this purchase?"
      )
    ) {
      return;
    }

    try {
      setDeletingId(id);

      await deletePurchase(id);

      showToast?.("Purchase deleted successfully.");
    } catch (error) {
      console.error("Purchase delete error:", error);

      showToast?.(
        error.response?.data?.message ||
          "Failed to delete purchase.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Purchases Management
          </h1>

          <p className="text-sm text-stone-500 mt-1">
            Manage raw material purchases.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={18} />
          Add Purchase
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">
              Total Purchases
            </p>

            <ShoppingCart className="text-orange-600" size={22} />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {purchases.length}
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">
              Purchase Amount
            </p>

            <IndianRupee className="text-green-600" size={22} />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            ₹{totalAmount.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm sm:col-span-2">
          <p className="text-sm text-stone-500">
            Total Purchased Quantity
          </p>

          <h2 className="text-2xl font-bold mt-3">
            {totalQuantity.toLocaleString("en-IN")} KG
          </h2>
        </div>

      </div>

      {/* Purchase History */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">

          <div>
            <h3 className="font-bold text-stone-800">
              Purchase History
            </h3>

            <p className="text-xs text-stone-400 mt-1">
              Complete record of purchased materials.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
            <Search size={17} className="text-stone-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search purchases..."
              className="bg-transparent outline-none text-sm w-full sm:w-48"
            />
          </div>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">

            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-4 font-medium">Supplier</th>
                <th className="px-5 py-4 font-medium">Material</th>
                <th className="px-5 py-4 font-medium">Quantity</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPurchases.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-stone-100 text-sm"
                >

                  <td className="px-5 py-4 font-medium">
                    {item.supplier}
                  </td>

                  <td className="px-5 py-4">
                    {item.material}
                  </td>

                  <td className="px-5 py-4 font-semibold text-green-700">
                    {Number(item.quantity || 0).toFixed(2)} KG
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4 text-stone-500">
                    {formatDate(item.date)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex gap-2">

                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        aria-label="Edit purchase"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePurchase(item.id)}
                        disabled={deletingId === item.id}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50"
                        aria-label="Delete purchase"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredPurchases.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-10 text-stone-400"
                  >
                    No purchase records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>
      </div>

      {/* Add / Edit Purchase Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3 overflow-y-auto">

          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-5 sm:p-6 my-auto">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editId !== null
                  ? "Edit Purchase"
                  : "Add New Purchase"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="p-2 rounded-lg hover:bg-stone-100 disabled:opacity-50"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Supplier Name
                </label>

                <input
                  required
                  value={form.supplier}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      supplier: e.target.value,
                    })
                  }
                  placeholder="Enter supplier name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Material Name
                </label>

                <input
                  required
                  value={form.material}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      material: e.target.value,
                    })
                  }
                  placeholder="Enter material name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Purchased Quantity (KG)
                </label>

                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      quantity: e.target.value,
                    })
                  }
                  placeholder="Enter quantity in KG"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Amount (₹)
                </label>

                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      amount: e.target.value,
                    })
                  }
                  placeholder="Enter amount"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Purchase Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                  />

                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        date: e.target.value,
                      })
                    }
                    className="w-full border border-stone-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-[#8B3035]"
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 border border-stone-200 rounded-xl py-3 text-sm font-medium disabled:opacity-50"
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
                    : editId !== null
                    ? "Update Purchase"
                    : "Save Purchase"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
