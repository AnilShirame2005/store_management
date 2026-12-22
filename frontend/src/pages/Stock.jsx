
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Package,
  AlertTriangle,
  Pencil,
  Trash2,
  X,
  RotateCcw,
} from "lucide-react";

import { useBusinessData } from "../context/BusinessDataContext";

export default function Stock() {
  const {
    stock,
    addStockItem,
    updateStockItem,
    deleteStockItem,
    wastages = [],
    addWastage,
    showToast,
  } = useBusinessData();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showWastageForm, setShowWastageForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    quantity: "",
    minStock: "",
  });

  const [wastageForm, setWastageForm] = useState({
    stockId: "",
    quantity: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const [saving, setSaving] = useState(false);
  const [savingWastage, setSavingWastage] = useState(false);

  const totalStock = stock.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const lowStock = stock.filter(
    (item) => Number(item.quantity) <= Number(item.minStock)
  ).length;

  const filteredStock = stock.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const availableItems = useMemo(
    () => stock.filter((item) => Number(item.quantity) > 0),
    [stock]
  );

  const selectedItem = stock.find(
    (item) => Number(item.id) === Number(wastageForm.stockId)
  );

  const openAddForm = () => {
    setEditId(null);
    setForm({
      name: "",
      quantity: "",
      minStock: "",
    });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditId(item.id);

    setForm({
      name: item.name,
      quantity: String(item.quantity),
      minStock: String(item.minStock),
    });

    setShowForm(true);
  };

  // Add or update stock through backend API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (
      !form.name.trim() ||
      form.quantity === "" ||
      form.minStock === "" ||
      !Number.isFinite(Number(form.quantity)) ||
      !Number.isFinite(Number(form.minStock)) ||
      Number(form.quantity) < 0 ||
      Number(form.minStock) < 0
    ) {
      showToast?.("Please enter valid stock details.", "error");
      return;
    }

    const updatedItem = {
      name: form.name.trim(),
      quantity: Number(form.quantity),
      minStock: Number(form.minStock),
    };

    try {
      setSaving(true);

      if (editId !== null) {
        await updateStockItem(editId, updatedItem);
      } else {
        await addStockItem(updatedItem);
      }

      setShowForm(false);
      setForm({
        name: "",
        quantity: "",
        minStock: "",
      });
      setEditId(null);

      showToast?.("Stock saved successfully.");
    } catch (error) {
      console.error("Stock save error:", error);
      showToast?.(
        error.response?.data?.message || "Failed to save stock.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete stock through backend API
  const deleteStock = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this stock item?"
      )
    ) {
      return;
    }

    try {
      await deleteStockItem(id);
      showToast?.("Stock deleted successfully.");
    } catch (error) {
      console.error("Stock delete error:", error);
      showToast?.(
        error.response?.data?.message || "Failed to delete stock.",
        "error"
      );
    }
  };

  // Record wastage through backend API
  const handleWastageSubmit = async (e) => {
    e.preventDefault();

    if (savingWastage) return;

    const quantity = Number(wastageForm.quantity);

    if (
      !wastageForm.stockId ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !wastageForm.date
    ) {
      showToast?.("Please enter valid wastage details.", "error");
      return;
    }

    if (
      !selectedItem ||
      quantity > Number(selectedItem.quantity)
    ) {
      showToast?.(
        "Wastage cannot exceed available stock.",
        "error"
      );
      return;
    }

    try {
      setSavingWastage(true);

      await addWastage({
        stockId: Number(wastageForm.stockId),
        quantity,
        date: wastageForm.date,
      });

      setShowWastageForm(false);

      setWastageForm({
        stockId: "",
        quantity: "",
        date: new Date().toISOString().slice(0, 10),
      });

      showToast?.("Wastage recorded successfully.");
    } catch (error) {
      console.error("Wastage save error:", error);
      showToast?.(
        error.response?.data?.message || "Failed to save wastage.",
        "error"
      );
    } finally {
      setSavingWastage(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Stock Management
          </h1>

          <p className="text-sm text-stone-500 mt-1">
            Manage your masala and raw material stock.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowWastageForm(true)}
            disabled={availableItems.length === 0}
            className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white px-4 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
          >
            <RotateCcw size={18} />
            Record Wastage
          </button>

          <button
            onClick={openAddForm}
            className="bg-[#8B3035] hover:bg-[#702329] text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
          >
            <Plus size={18} />
            Add Stock
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Total Items</p>
            <Package className="text-orange-600" size={22} />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {stock.length}
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Total Stock</p>
            <Package className="text-green-600" size={22} />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {totalStock.toLocaleString("en-IN")} KG
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 p-5 shadow-sm">
          <div className="flex justify-between items-center">
            <p className="text-sm text-stone-500">Low Stock Items</p>
            <AlertTriangle className="text-red-500" size={22} />
          </div>

          <h2 className="text-2xl font-bold mt-3">
            {lowStock}
          </h2>
        </div>

      </div>

      {/* Stock List */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">

        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-stone-800">
              Stock List
            </h3>

            <p className="text-xs text-stone-400 mt-1">
              View and manage available stock.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2">
            <Search size={17} className="text-stone-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stock..."
              className="bg-transparent outline-none text-sm w-full sm:w-48"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left">

            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-4 font-medium">Material Name</th>
                <th className="px-5 py-4 font-medium">Quantity</th>
                <th className="px-5 py-4 font-medium">Minimum Stock</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStock.map((item) => {
                const isLow =
                  Number(item.quantity) <= Number(item.minStock);

                return (
                  <tr
                    key={item.id}
                    className="border-t border-stone-100 text-sm"
                  >
                    <td className="px-5 py-4 font-medium">
                      {item.name}
                    </td>

                    <td className="px-5 py-4">
                      {item.quantity} KG
                    </td>

                    <td className="px-5 py-4 text-stone-500">
                      {item.minStock} KG
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          isLow
                            ? "bg-red-50 text-red-600"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {isLow ? "Low Stock" : "In Stock"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => openEditForm(item)}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          aria-label="Edit stock"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteStock(item.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label="Delete stock"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredStock.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-10 text-stone-400"
                  >
                    No stock items found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Wastage History */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">

        <div className="p-5">
          <h3 className="font-bold text-stone-800">
            Wastage History
          </h3>

          <p className="text-xs text-stone-400 mt-1">
            Recorded material wastage details.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left">

            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Material</th>
                <th className="px-5 py-4 font-medium">Wastage</th>
              </tr>
            </thead>

            <tbody>
              {wastages.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-stone-100 text-sm"
                >
                  <td className="px-5 py-4">
                    {item.date}
                  </td>

                  <td className="px-5 py-4 font-medium">
                    {item.material}
                  </td>

                  <td className="px-5 py-4 text-red-600">
                    {item.quantity} KG
                  </td>
                </tr>
              ))}

              {wastages.length === 0 && (
                <tr>
                  <td
                    colSpan="3"
                    className="text-center py-8 text-stone-400"
                  >
                    No wastage recorded yet.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Add/Edit Stock Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3">

          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-5 sm:p-6">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editId !== null ? "Edit Stock" : "Add New Stock"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Material Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter material name"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Available Quantity (KG)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                  placeholder="Enter quantity"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Minimum Stock Alert (KG)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minStock}
                  onChange={(e) =>
                    setForm({ ...form, minStock: e.target.value })
                  }
                  placeholder="Enter minimum stock"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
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
                  disabled={saving}
                  className="flex-1 bg-[#8B3035] hover:bg-[#702329] disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium"
                >
                  {saving
                    ? "Saving..."
                    : editId !== null
                    ? "Update Stock"
                    : "Save Stock"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Wastage Modal */}
      {showWastageForm && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-3">

          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-5 sm:p-6">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                Record Wastage
              </h2>

              <button
                onClick={() => setShowWastageForm(false)}
                className="p-2 rounded-lg hover:bg-stone-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleWastageSubmit} className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Material Name
                </label>

                <select
                  required
                  value={wastageForm.stockId}
                  onChange={(e) =>
                    setWastageForm({
                      ...wastageForm,
                      stockId: e.target.value,
                      quantity: "",
                    })
                  }
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                >
                  <option value="">Select material</option>

                  {availableItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedItem && (
                <p className="text-sm text-stone-500">
                  Available Stock:{" "}
                  <strong>{selectedItem.quantity} KG</strong>
                </p>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Wastage Quantity (KG)
                </label>

                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={selectedItem?.quantity}
                  value={wastageForm.quantity}
                  onChange={(e) =>
                    setWastageForm({
                      ...wastageForm,
                      quantity: e.target.value,
                    })
                  }
                  placeholder="Enter wastage quantity"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Wastage Date
                </label>

                <input
                  required
                  type="date"
                  value={wastageForm.date}
                  onChange={(e) =>
                    setWastageForm({
                      ...wastageForm,
                      date: e.target.value,
                    })
                  }
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:border-[#8B3035]"
                />
              </div>

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => setShowWastageForm(false)}
                  className="flex-1 border border-stone-200 rounded-xl py-3 text-sm font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingWastage}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white rounded-xl py-3 text-sm font-medium"
                >
                  {savingWastage ? "Saving..." : "Save Wastage"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
