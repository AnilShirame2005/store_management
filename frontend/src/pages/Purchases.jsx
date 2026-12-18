
import { useState } from "react";
import {
  Plus, Search, ShoppingCart, IndianRupee,
  Pencil, Trash2, X, CalendarDays
} from "lucide-react";
import { useBusinessData } from "../context/BusinessDataContext";

const emptyForm = {
  supplier: "",
  material: "",
  quantity: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function Purchases() {
  const { purchases, setPurchases } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const totalAmount = purchases.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalQuantity = purchases.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  const filteredPurchases = purchases.filter(item =>
    `${item.supplier} ${item.material}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm, date: new Date().toISOString().slice(0, 10) });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setForm({
      supplier: item.supplier,
      material: item.material,
      quantity: String(item.quantity),
      amount: String(item.amount),
      date: item.date,
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const updatedPurchase = {
      id: editId || Date.now(),
      supplier: form.supplier.trim(),
      material: form.material.trim(),
      quantity: Number(form.quantity),
      amount: Number(form.amount),
      date: form.date,
    };

    if (editId) {
      setPurchases(prev =>
        prev.map(item => item.id === editId ? updatedPurchase : item)
      );
    } else {
      setPurchases(prev => [updatedPurchase, ...prev]);
    }

    setShowForm(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const deletePurchase = (id) => {
    if (window.confirm("Delete this purchase record?")) {
      setPurchases(prev => prev.filter(item => item.id !== id));
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Purchases Management
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage your business purchases.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={18} />
          Add Purchase
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total Purchases</p>
            <ShoppingCart className="text-orange-600" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">{purchases.length}</h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-stone-500">Total Purchase Amount</p>
            <IndianRupee className="text-green-600" size={22} />
          </div>
          <h2 className="text-2xl font-bold mt-3">
            ₹{totalAmount.toLocaleString("en-IN")}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
        <p className="text-sm text-stone-500">Total Quantity Purchased</p>
        <h2 className="text-2xl font-bold mt-2">
          {totalQuantity.toLocaleString("en-IN")} KG
        </h2>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-stone-800">Purchase History</h3>
            <p className="text-xs text-stone-400 mt-1">
              View and manage purchase records.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
            <Search size={17} className="text-stone-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search purchases..."
              className="bg-transparent outline-none text-sm w-full sm:w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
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
              {filteredPurchases.map(item => (
                <tr key={item.id} className="border-t border-stone-100 text-sm">
                  <td className="px-5 py-4 font-medium">{item.supplier}</td>
                  <td className="px-5 py-4">{item.material}</td>
                  <td className="px-5 py-4">{item.quantity} KG</td>
                  <td className="px-5 py-4 font-semibold">
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-stone-500">
                    {formatDate(item.date)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        aria-label="Edit purchase"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deletePurchase(item.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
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
                  <td colSpan="6" className="text-center py-10 text-stone-400">
                    No purchase records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-5 sm:p-6 my-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editId ? "Edit Purchase" : "Add New Purchase"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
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
                  onChange={e => setForm({ ...form, supplier: e.target.value })}
                  placeholder="Enter supplier name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Material Name
                </label>
                <input
                  required
                  value={form.material}
                  onChange={e => setForm({ ...form, material: e.target.value })}
                  placeholder="Enter material name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Quantity (KG)
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                    placeholder="Enter KG"
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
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
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                    placeholder="Enter amount"
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Purchase Date
                </label>
                <div className="relative">
                  <CalendarDays size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full border border-stone-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-[#8B3035]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-stone-200 rounded-xl py-3 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#8B3035] hover:bg-[#702329] text-white rounded-xl py-3 text-sm font-medium"
                >
                  {editId ? "Update Purchase" : "Save Purchase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
